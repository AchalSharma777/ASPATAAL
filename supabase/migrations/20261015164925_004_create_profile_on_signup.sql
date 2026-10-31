/*
# Create profiles automatically during signup

## Purpose
Ensures every new ASPATAAL account receives its patient or facility-manager profile immediately, including signups where email confirmation delays the browser session.

## Changes
- Adds a SECURITY DEFINER trigger function on auth.users.
- Creates a matching profiles row from signup metadata: full_name, phone, and role.
- Adds a unique-safe insert so it never replaces an existing profile.

## Security
- The trigger function uses a fixed search_path and is not exposed to browser roles.
- Profile RLS remains owner-scoped for authenticated users.

## Important Notes
1. The frontend can still safely retry profile creation with an upsert.
2. Existing users are not modified.
3. No user data is deleted or changed.
*/
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''), 'ASPATAAL User'),
    NULLIF(NEW.raw_user_meta_data ->> 'phone', ''),
    CASE
      WHEN NEW.raw_user_meta_data ->> 'role' = 'facility_manager' THEN 'facility_manager'
      ELSE 'patient'
    END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
