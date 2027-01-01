# TASKS.md — Crochet Shop

Work through one small checkbox task at a time. Run `npm test` and `npm run lint` at the end of each slice.

---

## Slice 0: Setup & 1 Passing Test
- [x] Check Next.js 16 basics in `node_modules/next/dist/docs/` and create minimal `app/layout.tsx`, `app/globals.css`, and `app/page.tsx` so `npm run dev` renders a welcome page.
- [x] Ask the user before installing `vitest`, then install it as a devDependency.
- [x] Add `"test": "vitest run"` to `package.json` scripts and configure Vitest with the `@/` path alias (`vitest.config.ts`).
- [x] Create `lib/core/pricing.ts` with `calculateUnitPriceCents` and `formatPrice`.
- [x] Create `lib/core/pricing.test.ts` with at least 1 passing unit test.
- [x] Run `npm test`, `npm run lint`, and `npm run dev` and confirm everything passes.

## Slice 1: Save & List My Main Item in Supabase
- [ ] Create a Supabase project and save `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` (verify `.env.local` is git-ignored).
- [x] Ask the user before installing `@supabase/supabase-js` and `@supabase/ssr`, then install them.
- [ ] Create the `items` table in Supabase and save the SQL in `supabase/schema.sql`.
- [x] Add `lib/db/client.ts` (browser client) and `lib/db/server.ts` (server client).
- [x] Add `Item` types in `lib/core/types.ts` and `validateItemInput` + tests in `lib/core/validation.ts` / `lib/core/validation.test.ts`.
- [x] Add `listItems()` and `createItem()` in `lib/db/items.ts`.
- [x] Add a simple form + list (temporary on `/` until Slice 2 moves the form to `/admin`) to save a crochet item and display saved items.
- [ ] Confirm a newly added item is saved in Supabase and still appears after refreshing the page.

## Slice 2: Owner Login & Protected Item Management
- [ ] Enable Email/Password Auth in Supabase, create the owner account, and disable public sign-ups.
- [ ] Update RLS policies on `items` so everyone can read active items, and only the authenticated owner can insert/update/delete.
- [ ] Build `/admin/login` (email/password login form) and a sign-out button.
- [ ] Protect `/admin` and item server actions so signed-out visitors are redirected to `/admin/login`.
- [ ] Move the add-item form to `/admin`, and add edit + hide/show (`is_active`) controls and the optional `image_url` field.
- [ ] Clean up `/` so it only shows active crochet items to customers.

## Slice 3: Customizable Options on Items
- [ ] Create `option_groups` and `option_choices` tables in Supabase with RLS (public read, owner write) and update `supabase/schema.sql`.
- [ ] Add option types and validation helpers + tests in `lib/core/`.
- [ ] Add DB helpers in `lib/db/items.ts` to add/delete option groups and choices and fetch a single item with its options.
- [ ] Add UI inside `/admin` to manage option groups and choices (label + extra price, e.g., `Blue +$2.00`) for each item.
- [ ] Build `/items/[id]` showing the item photo, description, option selectors, and live calculated unit price.

## Slice 4: Shopping Cart
- [ ] Create `lib/core/cart.ts` with pure helpers (`addToCart`, `updateCartQuantity`, `removeFromCart`, `calculateOrderTotalCents`).
- [ ] Add unit tests in `lib/core/cart.test.ts` (including merging identical item + option selections and keeping different options separate).
- [ ] Add client cart state saved in `localStorage` and a cart link with item count in the header.
- [ ] Connect the "Add to cart" button on `/items/[id]` (requiring all required option groups to be selected first).
- [ ] Build `/cart` showing each item, its selected options, quantity `-`/`+` buttons, remove button, and total price.

## Slice 5: Guest Checkout & Orders in Supabase
- [ ] Create `orders` and `order_items` tables in Supabase with RLS (owner-only read/update; inserts handled safely via server action) and update `supabase/schema.sql`.
- [ ] Add `validateCheckoutInput` + unit tests in `lib/core/validation.ts` / `lib/core/validation.test.ts`.
- [ ] Add `createOrder()` (recalculating unit prices and totals from DB rows), `listOrders()`, and `updateOrderStatus()` in `lib/db/orders.ts`.
- [ ] Add the guest checkout form on `/cart` (name, phone, optional email, shipping address, notes, Cash on Delivery note).
- [ ] Build `/orders/[id]/confirmation` to show the placed order summary after checkout and clear the cart.
- [ ] Add an Orders section to `/admin` so the owner can view customer details, selected options, totals, and update status (`pending`, `confirmed`, `completed`, `cancelled`).

## Slice 6: Polish & Deploy to Vercel
- [ ] Add friendly empty states, loading/error messages, and mobile-friendly Tailwind styling across all pages.
- [ ] Run `npm test`, `npm run lint`, and `npm run build` and verify zero errors.
- [ ] Confirm `.env.local` is not tracked in git, then push the repo to GitHub.
- [ ] Deploy to Vercel and add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel environment variables.
- [ ] Add the live Vercel URL to Supabase Auth redirect URLs.
- [ ] Ask 3 friends to each place at least 1 order on the live site and verify all 3 appear in `/admin`.
