/*
# Reset database data (fresh start)

User requested a data reset. This clears user-generated data while keeping
the schema, catalog, and admin tooling intact:

1. Cleared tables
   - `order_items` and `orders` (purchase history)
   - `complaints` (complaint submissions)
   - `product_changes` (admin change log)
   - `profiles` (contact details, sizes) — also removes admin role claims
     so the next account created can claim admin again via the existing
     first-admin rule.
2. NOT touched
   - `products` catalog rows, `auth.users` accounts, table structures,
     policies, or functions.
3. Security
   - No security changes; data-only cleanup.
*/

DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM complaints;
DELETE FROM product_changes;
DELETE FROM profiles;
