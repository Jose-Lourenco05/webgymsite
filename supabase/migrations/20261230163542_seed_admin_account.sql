/*
# Seed the admin account (admin@example.com / admin1234)

1. What it does
   - Creates the admin user in auth.users with email admin@example.com and
     password admin1234 (owner-chosen demo credentials; email confirmation is
     disabled in this project so no verification step is needed).
   - Creates its profile row with role 'admin', so the admin login always has
     admin privileges.
   - Marks the email confirmed so sign-in works immediately.

2. Security notes
   - Password stored as a bcrypt hash via crypt(), never plaintext.
   - Idempotency guard: only inserts when no user with this email exists
     (checked via SELECT first, because auth.users.email has no unique
     constraint that ON CONFLICT could target).

3. Notes
   - This is a demo store; the owner should change the password after setup.
*/

DO $$
DECLARE
  v_id uuid;
BEGIN
  SELECT id INTO v_id FROM auth.users WHERE email = 'admin@example.com';

  IF v_id IS NULL THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email,
      encrypted_password, email_confirmed_at, raw_app_meta_data,
      raw_user_meta_data, created_at, updated_at, confirmation_token,
      recovery_token, email_change_token_new, email_change
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated', 'authenticated', 'admin@example.com',
      crypt('admin1234', gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}'::jsonb,
      '{}'::jsonb, now(), now(), '', '', '', ''
    )
    RETURNING id INTO v_id;
  END IF;

  INSERT INTO profiles (id, role, email, full_name)
  VALUES (v_id, 'admin', 'admin@example.com', 'Store Admin')
  ON CONFLICT (id) DO UPDATE
  SET role = 'admin', email = 'admin@example.com';
END $$;
