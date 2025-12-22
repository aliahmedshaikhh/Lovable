
-- Drop FK constraints that reference auth.users
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_id_fkey;
ALTER TABLE public.medical_records DROP CONSTRAINT IF EXISTS medical_records_user_id_fkey;
