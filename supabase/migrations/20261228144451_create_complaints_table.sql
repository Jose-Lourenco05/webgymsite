/*
# Create complaints table ("Livro de Reclamações")

1. New Tables
   - `complaints`
     - `id` (uuid, primary key, auto-generated)
     - `name` (text, not null) — name of the person submitting the complaint
     - `email` (text, not null) — contact email for follow-up
     - `order_number` (text, nullable) — optional order reference
     - `category` (text, not null) — complaint type (order, quality, delivery, website, other)
     - `message` (text, not null) — the complaint text
     - `created_at` (timestamptz, defaults to now)

2. Security
   - Row Level Security enabled on `complaints`.
   - INSERT allowed for `anon` and `authenticated` (any visitor can file a complaint).
   - NO SELECT policy: complaints are private — only store staff (service role) can read them.
   - Column-restricted INSERT grant so users cannot control internal fields like `id` or `created_at`.

3. Notes
   - This backs the public complaints book required by the store. No user accounts
     are linked; submissions are anonymous by design.
*/

CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  order_number text,
  category text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

GRANT INSERT (name, email, order_number, category, message) ON complaints TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can submit a complaint" ON complaints;

CREATE POLICY "Anyone can submit a complaint"
ON complaints FOR INSERT
TO anon, authenticated
WITH CHECK (true);
