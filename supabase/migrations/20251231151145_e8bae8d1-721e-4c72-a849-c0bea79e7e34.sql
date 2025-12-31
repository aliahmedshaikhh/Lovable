-- Create physician_profiles table
CREATE TABLE public.physician_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  designation TEXT NOT NULL,
  license_number TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  photo_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'suspended')),
  approved_by UUID,
  approved_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on physician_profiles
ALTER TABLE public.physician_profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for physician_profiles
CREATE POLICY "Physicians can view their own profile"
ON public.physician_profiles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Physicians can update their own profile"
ON public.physician_profiles
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Physicians can insert their own profile"
ON public.physician_profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all physician profiles"
ON public.physician_profiles
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update any physician profile"
ON public.physician_profiles
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

-- Create patient_physician_shares table for consent management
CREATE TABLE public.patient_physician_shares (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_user_id UUID NOT NULL,
  physician_user_id UUID NOT NULL,
  record_id UUID REFERENCES public.medical_records(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  shared_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  revoked_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(patient_user_id, physician_user_id, record_id)
);

-- Enable RLS on patient_physician_shares
ALTER TABLE public.patient_physician_shares ENABLE ROW LEVEL SECURITY;

-- Patients can create shares
CREATE POLICY "Patients can create shares"
ON public.patient_physician_shares
FOR INSERT
WITH CHECK (auth.uid() = patient_user_id);

-- Patients can view their shares
CREATE POLICY "Patients can view their shares"
ON public.patient_physician_shares
FOR SELECT
USING (auth.uid() = patient_user_id);

-- Patients can update (revoke) their shares
CREATE POLICY "Patients can update their shares"
ON public.patient_physician_shares
FOR UPDATE
USING (auth.uid() = patient_user_id);

-- Physicians can view shares for them
CREATE POLICY "Physicians can view shares for them"
ON public.patient_physician_shares
FOR SELECT
USING (auth.uid() = physician_user_id AND status = 'active');

-- Update physician_comments table to be immutable and linked to physician profiles
ALTER TABLE public.physician_comments 
ADD COLUMN IF NOT EXISTS physician_designation TEXT,
ADD COLUMN IF NOT EXISTS is_professional_comment BOOLEAN DEFAULT false;

-- Create trigger to prevent updates/deletes on professional physician comments
CREATE OR REPLACE FUNCTION public.prevent_physician_comment_modification()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.is_professional_comment = true THEN
    RAISE EXCEPTION 'Professional physician comments are immutable and cannot be modified or deleted';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER prevent_physician_comment_update
BEFORE UPDATE ON public.physician_comments
FOR EACH ROW
WHEN (OLD.is_professional_comment = true)
EXECUTE FUNCTION public.prevent_physician_comment_modification();

CREATE TRIGGER prevent_physician_comment_delete
BEFORE DELETE ON public.physician_comments
FOR EACH ROW
WHEN (OLD.is_professional_comment = true)
EXECUTE FUNCTION public.prevent_physician_comment_modification();

-- Allow physicians to insert comments on shared records
CREATE POLICY "Physicians can add comments on shared records"
ON public.physician_comments
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'physician') AND
  user_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.patient_physician_shares pps
    WHERE pps.physician_user_id = auth.uid()
    AND pps.record_id = physician_comments.record_id
    AND pps.status = 'active'
  )
);

-- Allow physicians to view comments on shared records
CREATE POLICY "Physicians can view comments on shared records"
ON public.physician_comments
FOR SELECT
USING (
  has_role(auth.uid(), 'physician') AND
  EXISTS (
    SELECT 1 FROM public.patient_physician_shares pps
    WHERE pps.physician_user_id = auth.uid()
    AND pps.record_id = physician_comments.record_id
    AND pps.status = 'active'
  )
);

-- Allow physicians to view their own comments
CREATE POLICY "Physicians can view their own comments"
ON public.physician_comments
FOR SELECT
USING (user_id = auth.uid() AND has_role(auth.uid(), 'physician'));

-- Create policy for physicians to view shared medical records
CREATE POLICY "Physicians can view shared records"
ON public.medical_records
FOR SELECT
USING (
  has_role(auth.uid(), 'physician') AND
  EXISTS (
    SELECT 1 FROM public.patient_physician_shares pps
    WHERE pps.physician_user_id = auth.uid()
    AND pps.record_id = medical_records.id
    AND pps.status = 'active'
  )
);

-- Create trigger to auto-assign physician role on profile creation
CREATE OR REPLACE FUNCTION public.handle_physician_signup()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, 'physician')
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_physician_profile_created
AFTER INSERT ON public.physician_profiles
FOR EACH ROW
EXECUTE FUNCTION public.handle_physician_signup();

-- Create physician audit logs table
CREATE TABLE public.physician_audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  physician_user_id UUID NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on physician_audit_logs
ALTER TABLE public.physician_audit_logs ENABLE ROW LEVEL SECURITY;

-- Physicians can view their own audit logs
CREATE POLICY "Physicians can view their own audit logs"
ON public.physician_audit_logs
FOR SELECT
USING (auth.uid() = physician_user_id);

-- Physicians can create audit logs
CREATE POLICY "Physicians can create audit logs"
ON public.physician_audit_logs
FOR INSERT
WITH CHECK (auth.uid() = physician_user_id);

-- Admins can view all audit logs
CREATE POLICY "Admins can view all physician audit logs"
ON public.physician_audit_logs
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Create updated_at trigger for physician_profiles
CREATE TRIGGER update_physician_profiles_updated_at
BEFORE UPDATE ON public.physician_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();