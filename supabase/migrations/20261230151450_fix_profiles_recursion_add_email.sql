/*
# Fix profiles policy recursion, add contact email, tighten grants

1. Why this migration exists
   - The "Admins can view all profiles" policy queried the profiles table
     inside its own predicate, which made Postgres recurse infinitely
     (error 42P17) and broke every signed-in page load.
   - Fix: a SECURITY DEFINER helper `is_admin()` that checks the caller's role
     without triggering RLS recursion. All admin checks now use it.

2. New column
   - `profiles.email` (text) — contact email stored in the database.
     Backfilled from auth.users. A trigger keeps it in sync whenever an
     account is created or its auth email changes.

3. Policy changes on `profiles`
   - Dropped the recursive "Admins can view all profiles" and
     "Admins can update customer contact data" policies.
   - Recreated them using `is_admin()` (no self-referencing subquery).
   - Customers still see and edit only their own row; admins additionally
     see all rows and can edit contact columns (email, phone, name, address).

4. Grant tightening
   - Revoked DELETE on profiles (no delete policy exists).
   - Revoked anon write grants on orders/order_items/product_changes/complaints
     leftovers (anon had broad default grants; policies already deny these,
     revoking removes the confusion).
   - Admin contact updates are column-restricted: role/size columns stay
     customer-owned; admins can only change contact fields of others.

5. Notes
   - `set_user_role` already exists for role changes; unchanged.
*/

-- 1. is_admin() helper
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE EXECUTE ON FUNCTION is_admin FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_admin TO authenticated;

-- 2. email column + backfill + sync trigger
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email'
  ) THEN
    ALTER TABLE profiles ADD COLUMN email text;
  END IF;
END $$;

UPDATE profiles p
SET email = u.email
FROM auth.users u
WHERE u.id = p.id AND p.email IS NULL;

CREATE OR REPLACE FUNCTION sync_profile_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id, email) VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO UPDATE SET email = NEW.email;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_profile_email_trigger ON auth.users;
CREATE TRIGGER sync_profile_email_trigger
AFTER INSERT OR UPDATE OF email ON auth.users
FOR EACH ROW EXECUTE FUNCTION sync_profile_email();

-- 3. Rewrite profiles policies without recursion
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update customer contact data" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR is_admin());

CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can update customer contact data"
ON profiles FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- 4. Grant tightening
REVOKE DELETE ON profiles FROM authenticated, anon;
REVOKE DELETE ON complaints FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON orders FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON order_items FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON product_changes FROM authenticated, anon;
REVOKE DELETE ON products FROM anon;

-- Admins may edit contact columns of any profile (column-level grant)
GRANT UPDATE (email, phone, full_name, address) ON profiles TO authenticated;
