# SPEC.md — Crochet Shop

> Blueprint for the local handmade crochet online shop. See [PRODUCT.md](./PRODUCT.md) for the product vision and [TASKS.md](./TASKS.md) for the step-by-step build checklist.

---

## 1. Context & Non-Goals

A simple online shop where a local crochet seller lists handmade dolls and items, adds customizable options to them, and lets customers browse, add items to a cart, and place guest orders.

- **Core loop:** Customers browse items -> choose options -> add to cart -> place a guest order.
- **Owner workflow:** The owner logs in to add/edit items, configure customizable options, and view incoming orders.
- **Done when:** Deployed on Vercel with a live URL, and 3 friends have each placed at least 1 order.

### Non-Goals (Not Now)
- Custom on-order request page (free-form requests for bespoke items not in the catalog).
- Online card payments (Stripe, PayPal, etc.) — v1 uses **Cash on Delivery / contact to pay**.
- Customer accounts or order-history portals — customers check out as **guests**.
- Image file uploads to Supabase Storage — v1 uses an **image URL** field on each item.
- Inventory/stock countdowns, promo codes, shipping-rate calculators, or automated email receipts.

---

## 2. Stack & Constraints

- **Framework:** Next.js `16.5.3` (App Router, `cacheComponents: true`, `partialPrefetching: true`), React `19.3.1`, TypeScript (`strict: true`, path alias `@/*`).
- **Styling:** Tailwind CSS `4.3.3`.
- **Database & Auth:** Supabase (PostgreSQL + Row Level Security + Email/Password Auth for the owner only).
- **Testing:** Vitest (installed in Slice 0; run via `npm test`).
- **Linting:** ESLint `10` with `eslint-config-next`.
- **Hosting:** Vercel.

### Constraints
- **Pure core logic:** `lib/core/` must have **zero** imports from `react`, `next`, or `@supabase/*` so business rules stay simple and fast to test with Vitest.
- **Money as integer cents:** Store all prices as integers (e.g., `price_cents = 1500` for `$15.00`, `price_delta_cents = 200` for `+$2.00`) to avoid rounding bugs.
- **Next.js 16 docs:** Check `node_modules/next/dist/docs/` before writing new Next.js App Router or caching code, because Next.js 16 has breaking changes.
- **Ask before adding packages:** Planned packages for later slices are `vitest` (Slice 0) and `@supabase/supabase-js` + `@supabase/ssr` (Slice 1).
- **Secrets safety:** Keep Supabase keys in `.env.local` (git-ignored via `.env*`). Never expose `SUPABASE_SERVICE_ROLE_KEY` to browser/client code.
- **Server-trusted totals:** When creating an order, recalculate `unit_price_cents` and `total_cents` on the server from database values — never trust prices sent by the browser.

---

## 3. Folder Map

```text
crochet_shop/
├── app/                              # Next.js App Router (UI pages, layouts, server actions)
│   ├── layout.tsx                    # Root layout (header, cart link, global styles)
│   ├── globals.css                   # Tailwind CSS entry file
│   ├── page.tsx                      # Public storefront catalog (lists active items)
│   ├── items/[id]/page.tsx           # Item details, option selectors, Add to Cart
│   ├── cart/page.tsx                 # Shopping cart + guest checkout form
│   ├── orders/[id]/confirmation/     # Order confirmation page (Cash on Delivery summary)
│   │   └── page.tsx
│   ├── admin/
│   │   ├── login/page.tsx            # Owner email/password sign-in page
│   │   └── page.tsx                  # Protected owner dashboard (items, options, orders)
│   └── actions/                      # Server Actions bridging UI -> lib/core -> lib/db
│       ├── items.ts                  # Create/update items & option groups/choices (owner)
│       └── orders.ts                 # Place guest order & update order status (owner)
├── lib/
│   ├── core/                         # Pure TypeScript ONLY (no React / Next / Supabase)
│   │   ├── types.ts                  # Shared domain types
│   │   ├── pricing.ts                # Price formatting, unit price & order total math
│   │   ├── cart.ts                   # Pure cart helpers (add, update qty, remove, merge)
│   │   ├── validation.ts             # Input checks for items, options, and checkout
│   │   └── *.test.ts                 # Vitest unit tests
│   └── db/                           # Supabase clients & database queries ONLY
│       ├── client.ts                 # Browser Supabase client (anon key)
│       ├── server.ts                 # Server Supabase client (cookie-aware for owner Auth)
│       ├── items.ts                  # Read/create/update items & options
│       └── orders.ts                 # Create guest order, list/read/update orders
├── supabase/                         # SQL schema & RLS policies saved for reference
│   └── schema.sql
└── public/                           # Static assets (placeholder image, icons)
```

---

## 4. Contracts & Data

### Database Tables (Supabase PostgreSQL)

1. **`items`** — handmade crochet products
   - `id` `uuid` PK, default `gen_random_uuid()`
   - `name` `text` NOT NULL
   - `description` `text` NOT NULL, default `''`
   - `price_cents` `integer` NOT NULL, CHECK (`price_cents >= 0`)
   - `image_url` `text` NULL (optional external image URL)
   - `is_active` `boolean` NOT NULL, default `true`
   - `created_at` `timestamptz` NOT NULL, default `now()`

2. **`option_groups`** — customizable categories per item (e.g., `Color`, `Size`)
   - `id` `uuid` PK, default `gen_random_uuid()`
   - `item_id` `uuid` NOT NULL, FK -> `items.id` ON DELETE CASCADE
   - `name` `text` NOT NULL
   - `is_required` `boolean` NOT NULL, default `true`
   - `sort_order` `integer` NOT NULL, default `0`

3. **`option_choices`** — selectable choices inside a group (e.g., `Pink +$0`, `Blue +$2`)
   - `id` `uuid` PK, default `gen_random_uuid()`
   - `group_id` `uuid` NOT NULL, FK -> `option_groups.id` ON DELETE CASCADE
   - `label` `text` NOT NULL
   - `price_delta_cents` `integer` NOT NULL, default `0`
   - `sort_order` `integer` NOT NULL, default `0`

4. **`orders`** — guest orders placed from the cart
   - `id` `uuid` PK, default `gen_random_uuid()`
   - `customer_name` `text` NOT NULL
   - `customer_phone` `text` NOT NULL
   - `customer_email` `text` NULL
   - `shipping_address` `text` NOT NULL
   - `notes` `text` NOT NULL, default `''`
   - `payment_method` `text` NOT NULL, default `'cash_on_delivery'`
   - `status` `text` NOT NULL, default `'pending'`, CHECK (`status` IN (`'pending'`, `'confirmed'`, `'completed'`, `'cancelled'`))
   - `total_cents` `integer` NOT NULL, CHECK (`total_cents >= 0`)
   - `created_at` `timestamptz` NOT NULL, default `now()`

5. **`order_items`** — line items saved inside an order (snapshots protect history)
   - `id` `uuid` PK, default `gen_random_uuid()`
   - `order_id` `uuid` NOT NULL, FK -> `orders.id` ON DELETE CASCADE
   - `item_id` `uuid` NULL, FK -> `items.id` ON DELETE SET NULL
   - `item_name_snapshot` `text` NOT NULL
   - `selected_options` `jsonb` NOT NULL, default `'[]'::jsonb` (array of `{ group, label, price_delta_cents }`)
   - `unit_price_cents` `integer` NOT NULL, CHECK (`unit_price_cents >= 0`)
   - `quantity` `integer` NOT NULL, CHECK (`quantity > 0`)

### Auth & Row Level Security (RLS) Contract
- **Single owner account:** Create the owner user in Supabase Auth (Email/Password) and **disable public sign-ups** in Supabase Auth settings so only the owner can authenticate.
- **`items`, `option_groups`, `option_choices`:**
  - `SELECT`: public (storefront shows `is_active = true` items; owner can view all).
  - `INSERT` / `UPDATE` / `DELETE`: authenticated owner only.
- **`orders`, `order_items`:**
  - `INSERT`: allowed for guest checkout through the server action after server-side price recalculation.
  - `SELECT` / `UPDATE`: authenticated owner only (the confirmation screen shows the just-placed order summary returned safely for that shopper without exposing other customers' orders).

### Core Function Contracts (`lib/core/`)
- `formatPrice(cents: number): string` — formats integer cents for display (e.g., `1500` -> `"$15.00"`).
- `calculateUnitPriceCents(basePriceCents: number, optionDeltasCents: number[]): number` — returns base price + sum of option deltas.
- `calculateOrderTotalCents(lines: { unitPriceCents: number; quantity: number }[]): number` — returns sum of `unitPriceCents * quantity`.
- `validateItemInput(input): Result<ItemInput>` — checks non-empty name, non-negative integer `price_cents`, and valid optional `image_url`.
- `validateOptionGroupInput(input)` / `validateOptionChoiceInput(input)` — checks non-empty labels and integer `price_delta_cents`.
- `validateCheckoutInput(input): Result<CheckoutInput>` — checks required customer name, phone, shipping address, optional valid email, and non-empty cart.

---

## 5. Acceptance Criteria

- [ ] `npm test`, `npm run lint`, and `npm run build` all pass with zero errors.
- [ ] `lib/core/` contains zero imports from `react`, `next`, or `@supabase/*`.
- [ ] Owner can sign in at `/admin/login` with email/password; signed-out visitors cannot access `/admin` or create/edit items.
- [ ] Owner can add an item (name, description, price, optional image URL) and it appears on `/` after a full page reload.
- [ ] Owner can add option groups and choices with optional extra price (e.g., `Color: Pink +$0, Blue +$2`) to an item.
- [ ] Customers can view an item, choose required options, see the updated price, add to cart, change quantity, and remove items.
- [ ] Customers can submit a guest Cash on Delivery order (name, phone, address, optional email/notes) and see a confirmation summary.
- [ ] Server recalculates item unit prices and order totals from the database (ignoring any tampered prices from the browser) and saves rows in `orders` and `order_items`.
- [ ] Owner can view submitted orders (customer details, chosen options, quantities, total) and update order status in `/admin`.
- [ ] App is deployed on Vercel with a live URL, and 3 friends have each placed at least 1 order.
