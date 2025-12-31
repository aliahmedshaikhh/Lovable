-- Add 'insurance' to app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'insurance';

-- Insurance organization roles enum
CREATE TYPE public.insurance_role AS ENUM ('claims_officer', 'medical_reviewer', 'finance', 'admin');

-- Insurance Organizations table
CREATE TABLE public.insurance_organizations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_name TEXT NOT NULL,
  registration_number TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL,
  jurisdiction TEXT,
  compliance_status TEXT NOT NULL DEFAULT 'pending' CHECK (compliance_status IN ('pending', 'verified', 'suspended')),
  logo_url TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insurance Users table (users within an organization)
CREATE TABLE public.insurance_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  organization_id UUID NOT NULL REFERENCES public.insurance_organizations(id) ON DELETE CASCADE,
  insurance_role insurance_role NOT NULL DEFAULT 'claims_officer',
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Patient Insurance Consents table (critical for compliance)
CREATE TABLE public.patient_insurance_consents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_user_id UUID NOT NULL,
  organization_id UUID NOT NULL REFERENCES public.insurance_organizations(id) ON DELETE CASCADE,
  claim_id UUID, -- Will reference insurance_claims
  data_scope TEXT[] NOT NULL DEFAULT '{}', -- e.g., ['health_score', 'ai_summary', 'lab_records']
  purpose TEXT NOT NULL, -- 'claims', 'underwriting', 'verification'
  allow_file_access BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'revoked', 'expired')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  responded_at TIMESTAMP WITH TIME ZONE,
  revoked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insurance Data Requests table
CREATE TABLE public.insurance_data_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES public.insurance_organizations(id) ON DELETE CASCADE,
  requester_user_id UUID NOT NULL,
  patient_user_id UUID NOT NULL,
  claim_id UUID, -- References the claim this request is for
  requested_data_scope TEXT[] NOT NULL, -- e.g., ['lab_records', 'imaging', 'prescriptions']
  purpose TEXT NOT NULL,
  time_range_start DATE,
  time_range_end DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'expired')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Update insurance_claims table to support organization model
ALTER TABLE public.insurance_claims 
  ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.insurance_organizations(id),
  ADD COLUMN IF NOT EXISTS patient_user_id UUID,
  ADD COLUMN IF NOT EXISTS policy_id TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_by UUID,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS decision_reason TEXT,
  ADD COLUMN IF NOT EXISTS related_record_ids UUID[] DEFAULT '{}';

-- Insurance Audit Logs table (immutable)
CREATE TABLE public.insurance_audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES public.insurance_organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  action TEXT NOT NULL, -- 'view_claim', 'approve_claim', 'reject_claim', 'request_data', 'view_patient_data'
  target_type TEXT NOT NULL, -- 'claim', 'patient', 'record', 'consent'
  target_id UUID,
  patient_user_id UUID, -- For tracking patient data access
  details JSONB DEFAULT '{}',
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.insurance_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_insurance_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_data_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user belongs to an insurance organization
CREATE OR REPLACE FUNCTION public.get_insurance_org_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id FROM public.insurance_users WHERE user_id = _user_id LIMIT 1
$$;

-- Helper function to check if user is verified insurance user
CREATE OR REPLACE FUNCTION public.is_verified_insurance_user(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.insurance_users iu
    JOIN public.insurance_organizations io ON io.id = iu.organization_id
    WHERE iu.user_id = _user_id 
    AND iu.verification_status = 'verified'
    AND io.compliance_status = 'verified'
  )
$$;

-- Insurance Organizations RLS Policies
CREATE POLICY "Admins can view all organizations" ON public.insurance_organizations
  FOR SELECT USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update organizations" ON public.insurance_organizations
  FOR UPDATE USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Insurance users can view their organization" ON public.insurance_organizations
  FOR SELECT USING (id = get_insurance_org_id(auth.uid()));

CREATE POLICY "Anyone can insert organization during signup" ON public.insurance_organizations
  FOR INSERT WITH CHECK (true);

-- Insurance Users RLS Policies
CREATE POLICY "Admins can view all insurance users" ON public.insurance_users
  FOR SELECT USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update insurance users" ON public.insurance_users
  FOR UPDATE USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Insurance users can view colleagues in org" ON public.insurance_users
  FOR SELECT USING (organization_id = get_insurance_org_id(auth.uid()));

CREATE POLICY "Insurance users can insert their profile" ON public.insurance_users
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Insurance users can update their profile" ON public.insurance_users
  FOR UPDATE USING (auth.uid() = user_id);

-- Patient Insurance Consents RLS Policies
CREATE POLICY "Patients can view their consents" ON public.patient_insurance_consents
  FOR SELECT USING (auth.uid() = patient_user_id);

CREATE POLICY "Patients can update their consents" ON public.patient_insurance_consents
  FOR UPDATE USING (auth.uid() = patient_user_id);

CREATE POLICY "Insurance users can view consents for their org" ON public.patient_insurance_consents
  FOR SELECT USING (organization_id = get_insurance_org_id(auth.uid()) AND status = 'approved');

CREATE POLICY "Insurance users can create consent requests" ON public.patient_insurance_consents
  FOR INSERT WITH CHECK (organization_id = get_insurance_org_id(auth.uid()));

-- Insurance Data Requests RLS Policies
CREATE POLICY "Patients can view requests for them" ON public.insurance_data_requests
  FOR SELECT USING (auth.uid() = patient_user_id);

CREATE POLICY "Patients can update requests for them" ON public.insurance_data_requests
  FOR UPDATE USING (auth.uid() = patient_user_id);

CREATE POLICY "Insurance users can view their org requests" ON public.insurance_data_requests
  FOR SELECT USING (organization_id = get_insurance_org_id(auth.uid()));

CREATE POLICY "Insurance users can create requests" ON public.insurance_data_requests
  FOR INSERT WITH CHECK (organization_id = get_insurance_org_id(auth.uid()) AND auth.uid() = requester_user_id);

-- Insurance Audit Logs RLS Policies (read-only for insurance users)
CREATE POLICY "Admins can view all audit logs" ON public.insurance_audit_logs
  FOR SELECT USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Insurance users can view their org audit logs" ON public.insurance_audit_logs
  FOR SELECT USING (organization_id = get_insurance_org_id(auth.uid()));

CREATE POLICY "Insurance users can create audit logs" ON public.insurance_audit_logs
  FOR INSERT WITH CHECK (organization_id = get_insurance_org_id(auth.uid()) AND auth.uid() = user_id);

-- Update insurance_claims RLS for organization model
CREATE POLICY "Insurance users can view org claims" ON public.insurance_claims
  FOR SELECT USING (organization_id = get_insurance_org_id(auth.uid()));

CREATE POLICY "Insurance users can update org claims" ON public.insurance_claims
  FOR UPDATE USING (organization_id = get_insurance_org_id(auth.uid()));

CREATE POLICY "Insurance users can create claims" ON public.insurance_claims
  FOR INSERT WITH CHECK (organization_id = get_insurance_org_id(auth.uid()));

-- Trigger to auto-assign insurance role on signup
CREATE OR REPLACE FUNCTION public.handle_insurance_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, 'insurance')
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_insurance_user_created
  AFTER INSERT ON public.insurance_users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_insurance_signup();

-- Add updated_at triggers
CREATE TRIGGER update_insurance_organizations_updated_at
  BEFORE UPDATE ON public.insurance_organizations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_insurance_users_updated_at
  BEFORE UPDATE ON public.insurance_users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();