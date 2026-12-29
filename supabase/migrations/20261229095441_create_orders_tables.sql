/*
# Orders and order items (real purchase history)

1. New Tables
   - `orders`
     - `id` (uuid, primary key, auto-generated)
     - `user_id` (uuid, not null, references auth.users) — the customer who
       placed the order; defaults to the authenticated user
     - `subtotal`, `shipping`, `total` (numeric) — amounts computed on the
       server from the products table, never taken from the client
     - `status` (text, default 'completed')
     - `created_at` (timestamptz)
   - `order_items`
     - `id` (uuid), `order_id` (uuid, references orders, cascade delete)
     - `product_id` (text), `name`, `color`, `size`, `quantity`, `unit_price`
     - a snapshot of each purchased line so history survives catalog changes

2. Security
   - RLS enabled on both tables.
   - `orders`: customers can SELECT only their own rows. No INSERT/UPDATE/DELETE
     grants — orders are created exclusively through the `create_order`
     SECURITY DEFINER function, which re-prices every line from the products
     table, bounds quantities (1–99), computes shipping (free over 75) and
     fills the owner from auth.uid(). A client can never set its own total.
   - `order_items`: customers can SELECT rows belonging to their own orders
     (checked through the parent order). Same write restriction.
   - `create_order`: EXECUTE granted to authenticated only, revoked from
     anon/PUBLIC. Caller identity is derived from auth.uid(), never a
     parameter.

3. Notes
   - Prices are looked up server-side from `products`, so a tampered client
     cannot buy at a forged price.
   - Quantity bound prevents negative or huge-quantity abuse.
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subtotal numeric(10,2) NOT NULL,
  shipping numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'refunded')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id text NOT NULL,
  name text NOT NULL,
  color text,
  size text,
  quantity integer NOT NULL CHECK (quantity >= 1),
  unit_price numeric(10,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items (order_id);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON orders TO authenticated;
GRANT SELECT ON order_items TO authenticated;

DROP POLICY IF EXISTS "Customers can view own orders" ON orders;
CREATE POLICY "Customers can view own orders"
ON orders FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Customers can view own order items" ON order_items;
CREATE POLICY "Customers can view own order items"
ON order_items FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
    AND orders.user_id = auth.uid()
  )
);

CREATE OR REPLACE FUNCTION create_order(p_items jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_item jsonb;
  v_product products%ROWTYPE;
  v_qty integer;
  v_subtotal numeric := 0;
  v_shipping numeric;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 OR jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'Invalid items';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := (v_item->>'quantity')::integer;
    IF v_qty IS NULL OR v_qty < 1 OR v_qty > 99 THEN
      RAISE EXCEPTION 'Invalid quantity';
    END IF;
    SELECT * INTO v_product FROM products WHERE id = (v_item->>'productId') AND active;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Unknown product';
    END IF;
    v_subtotal := v_subtotal + v_product.price * v_qty;
  END LOOP;

  v_shipping := CASE WHEN v_subtotal >= 75 THEN 0 ELSE 6.90 END;

  INSERT INTO orders (user_id, subtotal, shipping, total)
  VALUES (auth.uid(), v_subtotal, v_shipping, v_subtotal + v_shipping)
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    SELECT * INTO v_product FROM products WHERE id = (v_item->>'productId') AND active;
    v_qty := (v_item->>'quantity')::integer;
    INSERT INTO order_items (order_id, product_id, name, color, size, quantity, unit_price)
    VALUES (v_order_id, v_product.id, v_product.name_en, v_item->>'color', v_item->>'size', v_qty, v_product.price);
  END LOOP;

  RETURN v_order_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION create_order FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION create_order TO authenticated;
