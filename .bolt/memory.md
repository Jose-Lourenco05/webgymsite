# Project memory

## Product intent & audience

- Fictional gym apparel e-commerce site ("IRONPULSE") — demo/portfolio, no real payments.
- Feature-rich bilingual (EN/PT) store with accounts, complaints book, customer profiles, and an admin panel.
- Audience: fitness-oriented shoppers; user is the creator iterating on features.
- Catalog: 11 products across 7 categories, including Velocity Runner Sneakers (unisex 38–45), Sprint Running Shorts (women), Recharge Joggers (unisex).

## Brand personality & voice

- Athletic, energetic, motivational tone; bold gym-culture branding; all content fictional.

## Visual design & UX direction

- Dark charcoal + lime accent palette; athletic/streetwear aesthetic.
- Vite + React + Tailwind + lucide-react icons, `@/` path alias.
- Product grid with category filters, search, sorting (price/name).
- Hover swaps to second photo; detail view has gallery, color swatches changing photos, size picker, quantity stepper.
- Cart: size/color variants, quantity editing, remove, free-shipping progress bar, demo checkout with confirmation; persists client-side.
- Extras: wishlist hearts, New/Sale/Best Seller badges, star ratings, hero banner, footer.
- i18n: EN/PT toggle in top bar; all UI, menus, product names/descriptions, categories, cart, checkout, auth forms translate via a central i18n file.
- Profile page: view/edit email, phone, address, name; size pickers for tops, bottoms, shoe size; "Recommended for you" section filtering products by those sizes.
- Admin panel accessible via top bar button; three tabs (Complaints, Stock & Prices, Change Log).

## Decisions, constraints & rationale

- No real payment processing — checkout is a demo flow.
- Real externally-sourced product photos for authenticity.
- Stack kept minimal per global instructions (`.bolt/prompt`); no extra UI/icon packages.
- Auth: Supabase Auth; sign-up collects email, phone, and password — contact details stored in the database at registration. Login button opens sign-in window; signed-in state shows "My Profile" button. Never store or echo credentials in memory.
- First account created becomes the admin; admins see the Admin Panel button.
- Admin panel: complaints management (status open/in-progress/resolved + internal notes); editable product price/stock with saved changes reflected in shop for signed-in visitors; automatic change log with before → after values and timestamps.
- Complaints book: form (name, email, order number, type, message) saved to Supabase; submissions private to admins only.
- Cart persistence remains client-side only.
- Known limitation: admin edits only affect DB copies of price/stock; product photos/descriptions still come from the app.

## Open questions & assumptions

- Full catalog (photos, descriptions) still lives in the app; only price/stock/active are admin-editable in the DB.
- Admin panel assumes the user claims the first (admin) account; no admin role assignment flow yet.
- Orders: real persistence now exists via `create_order` SECURITY DEFINER (server-side re-pricing from products table, free shipping over 75, quantity bounds). Signed-in checkout saves orders; anonymous checkout stays demo-only. Profile page has "My details" / "Order history" tabs. Stock is NOT decremented on order yet — could be added next.