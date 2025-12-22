-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('patient', 'hospital', 'admin');

-- Create enum for approval status
CREATE TYPE public.approval_status AS ENUM ('pending', 'approved', 'rejected');

-- Create enum for request status
CREATE TYPE public.request_status AS ENUM ('pending', 'approved', 'rejected', 'expired');

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'patient',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Create hospital_profiles table
CREATE TABLE public.hospital_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  hospital_name TEXT NOT NULL,
  registration_number TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  departments TEXT[],
  description TEXT,
  logo_url TEXT,
  approval_status approval_status NOT NULL DEFAULT 'pending',
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create data_requests table for hospitals requesting patient data
CREATE TABLE public.data_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  patient_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  record_id UUID REFERENCES public.medical_records(id) ON DELETE CASCADE,
  permission permission_type NOT NULL DEFAULT 'view',
  reason TEXT NOT NULL,
  status request_status NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMP WITH TIME ZONE,
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_requests ENABLE ROW LEVEL SECURITY;

-- Security definer function to check user role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- user_roles policies
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own role"
ON public.user_roles FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- hospital_profiles policies
CREATE POLICY "Hospital users can view their own profile"
ON public.hospital_profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Hospital users can insert their own profile"
ON public.hospital_profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Hospital users can update their own profile"
ON public.hospital_profiles FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Approved hospitals are publicly viewable"
ON public.hospital_profiles FOR SELECT
USING (approval_status = 'approved');

CREATE POLICY "Admins can view all hospital profiles"
ON public.hospital_profiles FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update any hospital profile"
ON public.hospital_profiles FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

-- data_requests policies
CREATE POLICY "Hospitals can view their own requests"
ON public.data_requests FOR SELECT
USING (auth.uid() = hospital_user_id);

CREATE POLICY "Hospitals can create requests"
ON public.data_requests FOR INSERT
WITH CHECK (auth.uid() = hospital_user_id);

CREATE POLICY "Patients can view requests for their data"
ON public.data_requests FOR SELECT
USING (auth.uid() = patient_user_id);

CREATE POLICY "Patients can update requests for their data"
ON public.data_requests FOR UPDATE
USING (auth.uid() = patient_user_id);

-- Add trigger for hospital_profiles updated_at
CREATE TRIGGER update_hospital_profiles_updated_at
  BEFORE UPDATE ON public.hospital_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to handle hospital user creation (assigns hospital role)
CREATE OR REPLACE FUNCTION public.handle_hospital_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Insert hospital role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, 'hospital');
  RETURN NEW;
END;
$$;

-- Trigger to assign hospital role when hospital profile is created
CREATE TRIGGER on_hospital_profile_created
  AFTER INSERT ON public.hospital_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_hospital_signup();