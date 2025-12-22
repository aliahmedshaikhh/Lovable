
-- Drop the trigger that fires on hospital_profiles insert
DROP TRIGGER IF EXISTS on_hospital_profile_created ON public.hospital_profiles;

-- Also drop FK constraint on user_roles if it exists
ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS user_roles_user_id_fkey;
