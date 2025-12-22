
-- Drop the foreign key constraint on hospital_profiles.user_id
ALTER TABLE public.hospital_profiles DROP CONSTRAINT IF EXISTS hospital_profiles_user_id_fkey;
