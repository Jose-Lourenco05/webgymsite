/*
# Profiles, product catalog tables, admin role, and complaint access

1. New Tables
   - `profiles`
     - `id` (uuid, primary key, references auth.users) — one row per account
     - `role` (text, not null, default 'customer') — 'customer' or 'admin'
     - `full_name`, `address`, `phone` (text) — contact details shown on the profile page
     - `top_size`, `bottom_size`, `shoe_size` (text) — used for size recommendations
     - `created_at`, `updated_at` (timestamptz)
   - `products`
     - `id` (text, primary key) — matches the frontend product ids (e.g. 'apex-tee')
     - `name_en`, `name_pt`, `tagline_en`, `tagline_pt` (text) — bilingual content
     - `category` (text) — Tops / Hoodies / Leggings / Shorts / Pants / Sneakers / Accessories
     - `price` (numeric) — current price
     - `stock` (integer) — units in stock, editable by admins
     - `sizes` (text[]) — available sizes
     - `active` (boolean) — soft toggle so products can be hidden without deleting
     - `created_at`, `updated_at` (timestamptz)
   - `product_changes` (admin change log)
     - `id` (uuid), `product_id` (text, references products), `admin_id` (uuid)
     - `field` (text) — which field changed (price, stock, ...)
     - `old_value`, `new_value` (text)
     - `created_at`

2. Modified Tables
   - `complaints`: added `status` (text, default 'open') and `admin_note` (text)
     so admins can track and respond to complaints.

3. Security
   - RLS enabled on all new tables.
   - `profiles`: users see and edit only their own row. Role column is NOT
     user-writable (column-level grant); role changes go through the
     `promote_first_admin` / `set_user_role` SECURITY DEFINER functions.
   - `products`: all signed-in users can READ; only admins can write, enforced
     by policies that check the caller's profiles.role. Stock changes by
     admins are logged automatically by trigger `log_product_changes`.
   - `product_changes`: readable by admins only; inserts happen only via the
     trigger (no client INSERT grant at all).
   - `complaints`: added SELECT policy for admins only (previously private).
     Updates (status/notes) restricted to admins, column-level grant.
   - Every new user gets a profile row automatically via trigger
     `on_auth_user_created` (SECURITY DEFINER, reads auth.users).
   - `promote_first_admin()`: SECURITY DEFINER — the FIRST user to claim admin
     becomes admin; afterwards only admins can promote others. This seeds the
     first admin account safely without any SQL console work.
   - Catalog seed: the 11 existing products are inserted with default stock.

4. Notes
   - `set_user_role` allows admins to promote/demote other users between
     'customer' and 'admin' only.
   - All authorization inside functions derives the caller from auth.uid().
*/

-- ============ 1. PROFILES ============

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  full_name text,
  address text,
  phone text,
  top_size text,
  bottom_size text,
  shoe_size text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Role must never be client-writable
REVOKE UPDATE ON profiles FROM authenticated;
GRANT UPDATE (full_name, address, phone, top_size, bottom_size, shoe_size) ON profiles TO authenticated;

-- Auto-create a profile for every new user
CREATE OR REPLACE FUNCTION create_profile_for_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id) VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION create_profile_for_user();

-- ============ 2. ADMIN ROLE MANAGEMENT ============

CREATE OR REPLACE FUNCTION promote_first_admin()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  admin_count integer;
BEGIN
  SELECT count(*) INTO admin_count FROM profiles WHERE role = 'admin';

  IF admin_count = 0 THEN
    UPDATE profiles SET role = 'admin' WHERE id = auth.uid();
  ELSIF admin_count > 0 THEN
    IF NOT EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    ) THEN
      RAISE EXCEPTION 'Not authorized';
    END IF;
    UPDATE profiles SET role = 'admin' WHERE id = auth.uid();
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION promote_first_admin FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION promote_first_admin TO authenticated;

CREATE OR REPLACE FUNCTION set_user_role(p_user uuid, p_role text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_role NOT IN ('customer', 'admin') THEN
    RAISE EXCEPTION 'Invalid role';
  END IF;

  UPDATE profiles SET role = p_role WHERE id = p_user;
END;
$$;

REVOKE EXECUTE ON FUNCTION set_user_role FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION set_user_role TO authenticated;

-- ============ 3. PRODUCTS ============

CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  name_en text NOT NULL,
  name_pt text NOT NULL,
  tagline_en text,
  tagline_pt text,
  category text NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  sizes text[] NOT NULL DEFAULT '{}',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON products TO authenticated;

DROP POLICY IF EXISTS "Signed-in users can view products" ON products;
CREATE POLICY "Signed-in users can view products"
ON products FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can insert products" ON products;
CREATE POLICY "Admins can insert products"
ON products FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "Admins can update products" ON products;
CREATE POLICY "Admins can update products"
ON products FOR UPDATE
TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "Admins can delete products" ON products;
CREATE POLICY "Admins can delete products"
ON products FOR DELETE
TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

GRANT INSERT, UPDATE, DELETE ON products TO authenticated;

-- ============ 4. PRODUCT CHANGE LOG ============

CREATE TABLE IF NOT EXISTS product_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  admin_id uuid NOT NULL DEFAULT auth.uid(),
  field text NOT NULL,
  old_value text,
  new_value text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE product_changes ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON product_changes TO authenticated;

DROP POLICY IF EXISTS "Admins can view change log" ON product_changes;
CREATE POLICY "Admins can view change log"
ON product_changes FOR SELECT
TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- No INSERT/UPDATE/DELETE grants: only the trigger writes here.

CREATE OR REPLACE FUNCTION log_product_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NEW.price IS DISTINCT FROM OLD.price THEN
    INSERT INTO product_changes (product_id, admin_id, field, old_value, new_value)
    VALUES (NEW.id, auth.uid(), 'price', OLD.price::text, NEW.price::text);
  END IF;
  IF NEW.stock IS DISTINCT FROM OLD.stock THEN
    INSERT INTO product_changes (product_id, admin_id, field, old_value, new_value)
    VALUES (NEW.id, auth.uid(), 'stock', OLD.stock::text, NEW.stock::text);
  END IF;
  IF NEW.name_en IS DISTINCT FROM OLD.name_en THEN
    INSERT INTO product_changes (product_id, admin_id, field, old_value, new_value)
    VALUES (NEW.id, auth.uid(), 'name_en', OLD.name_en, NEW.name_en);
  END IF;
  IF NEW.name_pt IS DISTINCT FROM OLD.name_pt THEN
    INSERT INTO product_changes (product_id, admin_id, field, old_value, new_value)
    VALUES (NEW.id, auth.uid(), 'name_pt', OLD.name_pt, NEW.name_pt);
  END IF;
  IF NEW.active IS DISTINCT FROM OLD.active THEN
    INSERT INTO product_changes (product_id, admin_id, field, old_value, new_value)
    VALUES (NEW.id, auth.uid(), 'active', OLD.active::text, NEW.active::text);
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS products_change_log ON products;
CREATE TRIGGER products_change_log
BEFORE UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION log_product_changes();

-- ============ 5. COMPLAINTS: ADMIN ACCESS ============

-- Add tracking columns (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'complaints' AND column_name = 'status'
  ) THEN
    ALTER TABLE complaints ADD COLUMN status text NOT NULL DEFAULT 'open';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'complaints' AND column_name = 'admin_note'
  ) THEN
    ALTER TABLE complaints ADD COLUMN admin_note text;
  END IF;
END $$;

DROP POLICY IF EXISTS "Admins can view complaints" ON complaints;
CREATE POLICY "Admins can view complaints"
ON complaints FOR SELECT
TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "Admins can update complaints" ON complaints;
CREATE POLICY "Admins can update complaints"
ON complaints FOR UPDATE
TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

REVOKE UPDATE ON complaints FROM authenticated;
GRANT UPDATE (status, admin_note) ON complaints TO authenticated;

-- ============ 6. SEED CATALOG ============

INSERT INTO products (id, name_en, name_pt, tagline_en, tagline_pt, category, price, stock, sizes) VALUES
  ('apex-tee', 'Apex Performance Tee', 'T-shirt Apex Performance', 'Featherweight dry-knit fabric that moves when you do.', 'Tecido leve de malha seca que acompanha cada movimento.', 'Tops', 34, 120, ARRAY['S','M','L','XL','XXL']),
  ('momentum-tank', 'Momentum Training Tank', 'Top Momentum Training', 'Full range of motion for arm days and PR attempts.', 'Liberdade total de movimento para o dia de braços e novos recordes.', 'Tops', 27, 85, ARRAY['S','M','L','XL']),
  ('storm-hoodie', 'Storm Oversized Hoodie', 'Sweatshirt Storm Oversized', 'Heavyweight brushed fleece for warmups and rest days.', 'Malha pesada e macia para aquecimentos e dias de descanso.', 'Hoodies', 68, 60, ARRAY['S','M','L','XL']),
  ('run-hoodie', 'Runner Zip Hoodie', 'Sweatshirt Runner Zip', 'Wind-resistant shell with thumbhole cuffs.', 'Corta-vento com punhos para os polegares.', 'Hoodies', 74, 45, ARRAY['S','M','L','XL']),
  ('sculpt-legging', 'Sculpt Compression Leggings', 'Leggings Sculpt de Compressão', 'Squat-proof sculpting knit with a high-rise waistband.', 'Malha modeladora infalível com cintura subida.', 'Leggings', 54, 140, ARRAY['XS','S','M','L','XL']),
  ('flex-shorts', 'Flex 7" Training Shorts', 'Shorts Flex 7" de Treino', 'Quick-dry woven shell with secure zip pocket.', 'Tecido de secagem rápida com bolso de fecho seguro.', 'Shorts', 38, 95, ARRAY['S','M','L','XL']),
  ('velocity-sneakers', 'Velocity Runner Sneakers', 'Sapatilhas Velocity Runner', 'Responsive foam midsole built for long-distance pace.', 'Entressola de espuma reativa pensada para longas distâncias.', 'Sneakers', 119, 70, ARRAY['38','39','40','41','42','43','44','45']),
  ('sprint-shorts-w', 'Sprint Running Shorts', 'Shorts Sprint de Corrida', 'Featherlight split shorts with a supportive inner liner.', 'Shorts levementíssimos com forro interior de suporte.', 'Shorts', 32, 110, ARRAY['XS','S','M','L']),
  ('recharge-joggers', 'Recharge Joggers', 'Calças de Treino Recharge', 'Unisex tapered joggers in soft loopback cotton.', 'Calças unissex ajustadas em algodão macio.', 'Pants', 58, 88, ARRAY['XS','S','M','L','XL']),
  ('grip-set', 'Grip Kit — Straps & Rope', 'Kit Grip — Tirantes e Corda', 'Everything for pull days: lifting straps and speed rope.', 'Tudo para o dia de puxadas: tirantes e corda de velocidade.', 'Accessories', 29, 150, ARRAY['One Size']),
  ('core-dumbbells', 'Core Home Dumbbell Pair', 'Par de Halteres Core Home', 'Neoprene-coated pairs for home and travel workouts.', 'Pares revestidos a neopreno para treinar em casa ou em viagem.', 'Accessories', 45, 65, ARRAY['One Size'])
ON CONFLICT (id) DO NOTHING;
