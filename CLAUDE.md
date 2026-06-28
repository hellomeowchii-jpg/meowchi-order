@AGENTS.md

# Meowchi Order — Codebase Guide

Meowchi is a mobile-first food ordering web app for a homemade food business in Cairo, Egypt (dimsum, mochi, mentai rice). Customers browse the menu, build a cart, and place orders via WhatsApp. There is no payment gateway — orders are finalized through a WhatsApp message sent to the admin.

---

## Tech Stack

| Layer | Library | Version |
|---|---|---|
| Framework | Next.js App Router | 16.2.9 |
| UI | React | 19.2.4 |
| Language | TypeScript (strict) | ^5 |
| Styling | Tailwind CSS v4 | @tailwindcss/postcss |
| Animation | Framer Motion | 12.42.0 |
| State | Zustand | 5.0.14 |
| Backend | Supabase (PostgreSQL) | 2.108.2 |
| Icons | Lucide React | 1.21.0 |
| Class utility | clsx + tailwind-merge | 2.1.1 / 3.6.0 |

---

## File Structure

```
meowchi-order/
├── app/
│   ├── layout.tsx            # Root layout: metadata, 430px max-width container, font classes
│   ├── page.tsx              # Home/menu page: hero, categories, menu grid, cart FAB, bottom nav
│   ├── checkout/
│   │   └── page.tsx          # Multi-step checkout: cart → delivery → summary → confirm
│   ├── thankyou/
│   │   └── page.tsx          # Order confirmation with delivery time estimates
│   └── globals.css           # Tailwind v4 theme: colors, fonts, grain texture, safe areas
├── lib/
│   ├── supabase.ts           # Supabase client singleton; all DB types and query functions
│   ├── menu-data.ts          # Menu items, categories, delivery areas, business constants
│   └── utils.ts              # cn(), formatDate(), formatCurrency(), buildWAOrderMessage(), etc.
├── stores/
│   ├── cart.ts               # Zustand cart store (persisted to localStorage as "meowchi-cart")
│   └── customer.ts           # Zustand customer store (only `wa` field persisted)
├── public/
│   └── images/               # Static images: hero.png, dimsum.jpg, mochi.jpg
├── next.config.ts            # Minimal Next.js config (no custom settings currently)
├── tsconfig.json             # Strict TypeScript; path alias @/* → root
├── eslint.config.mjs         # ESLint 9 flat config (next/core-web-vitals + typescript)
└── postcss.config.mjs        # PostCSS with @tailwindcss/postcss plugin
```

---

## Development Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## Architecture Conventions

### Components
- **All pages use `"use client"`** — the app has no server components currently.
- **Components are defined within their page file**, not in a separate `/components` directory. Sub-components are plain functions co-located in the same file.
- New pages go under `app/<route>/page.tsx`. Do not create a `pages/` directory.
- Do not create a `/components` directory unless explicitly instructed.

### Imports & Path Aliases
- Use the `@/*` alias for all internal imports: `import { cn } from "@/lib/utils"`.
- Never use relative `../` paths.

### No API Routes
- All database operations run directly from the browser via the Supabase client. There are no Next.js API routes (`app/api/`) and no server actions.
- Do not add API routes or server actions without explicit instruction.

---

## Styling

### Tailwind v4
- Theme is defined with `@theme { ... }` inside `app/globals.css` — there is **no `tailwind.config.js`**.
- Do not create a `tailwind.config.js` or `tailwind.config.ts`.
- PostCSS is handled by `@tailwindcss/postcss` (configured in `postcss.config.mjs`).

### Brand Tokens
| Token | Value | Use |
|---|---|---|
| Navy | `#0A2E5C` | Primary color, headings, buttons |
| Beige | `#C7B18A` | Accents, borders |
| Off-white | `#F8F6F2` | Page background |
| WA green | `#25D366` | WhatsApp CTAs |

### Typography
- **Cormorant Garamond** (serif) — headings and elegant copy.
- **DM Sans** (sans-serif) — body text, UI labels.

### Layout
- Mobile-first, max-width **430px** centered container (set in `app/layout.tsx`).
- No desktop breakpoints exist; do not add them.

### Class Utility
- Always use `cn()` from `@/lib/utils` for conditional or merged Tailwind classes — it wraps `clsx` + `tailwind-merge`.

---

## State Management

### Cart Store (`stores/cart.ts`)
- Persisted to localStorage under the key `"meowchi-cart"`.
- Items identified by `id + variant` combination (duplicates are merged by incrementing qty).
- Key methods: `addItem`, `removeItem`, `updateQty`, `clearCart`, `totalItems()`, `totalPrice()`.

### Customer Store (`stores/customer.ts`)
- Only the `wa` (WhatsApp number) field is persisted to localStorage (`"meowchi-customer"`).
- `customer`, `addresses`, and `primaryAddress` are fetched fresh from Supabase on page load.
- Key methods: `setWa`, `setCustomer`, `updateAddresses`, `logout`, `isLoggedIn()`.

---

## Database (Supabase)

### Tables
| Table | Purpose |
|---|---|
| `orders` | One row per placed order |
| `customers` | Customer profiles keyed by WhatsApp number |
| `customer_addresses` | Saved delivery addresses per customer |
| `holidays` | Business closure date ranges |

### Types
All TypeScript types are in `lib/supabase.ts`: `Order`, `Customer`, `CustomerAddress`.

### Query Functions (`lib/supabase.ts`)
- `checkSlots(dateStr)` — count delivery orders for a given date
- `getHolidays()` — fetch holiday ranges
- `getCustomer(wa)` / `upsertCustomer(wa, name)` — customer CRUD
- `getCustomerAddresses(wa)` / `getPrimaryAddress(wa)` — address queries
- `saveAddress(wa, address)` — insert new address, demoting old primaries
- `getCustomerOrders(wa)` — order history

### Environment Variables
Create a `.env.local` file (never commit it):
```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

---

## Business Rules

- **No orders on Fridays or Saturdays** (Egyptian weekend). `getNextValidDate()` in `lib/utils.ts` auto-skips these.
- **Same-day cutoff at 12:00** — orders placed after noon are scheduled for the next valid date.
- **Max 40 delivery slots per date** (`MAX_DELIVERY_SLOTS` in `lib/menu-data.ts`).
- **Delivery areas and fees** are defined statically in `DELIVERY_AREAS` in `lib/menu-data.ts`.
- **Menu is static** — all items, categories, and variants live in `lib/menu-data.ts`. There is no CMS.
- **Loyalty stamps**: goal is `STAMP_GOAL = 5` stamps; tracked on the `customers.stamp_count` column.
- **Currency**: Egyptian Pounds, formatted as `"LE X"` by `formatCurrency()` in `lib/utils.ts`.
- **WhatsApp numbers**: normalized to `+20XXXXXXXXXX` format by `formatWA()` in `lib/utils.ts`.

---

## What NOT to Do

- Do not create a `pages/` directory — this app uses the App Router exclusively.
- Do not create `tailwind.config.js` / `tailwind.config.ts` — Tailwind v4 theme lives in `globals.css`.
- Do not add a `/components` directory — components are co-located in page files.
- Do not add API routes (`app/api/`) or server actions — all DB calls go through the Supabase client.
- Do not add Prettier, Husky, or lint-staged — none are configured.
- Do not use relative `../` imports — always use the `@/*` alias.
