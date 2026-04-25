# PROJECT SUMMARY — Prime Storm Panel

This document summarizes the current state of the **Prime Storm** panel/web app: what was built/updated, how it works, and where the key pieces live.

---

## Project overview

Prime Storm is a **Next.js (App Router)** web application with:

- **Customer-facing website**: home, products catalog, support, terms.
- **Admin/settings area**: product management (create/edit/delete, image upload, active + stock), licenses, users, and an analytics dashboard.
- **Backend**: API routes in `src/app/api/*` backed by **PostgreSQL** via **Prisma**. Product lists are cached (Redis/ioredis).

---

## Technologies used

- **Frontend**: Next.js `16.x`, React `19.x`, TypeScript
- **Styling**: Tailwind CSS v4 (utility-first) + a small amount of global CSS in `src/app/globals.css`
- **Backend**: Next.js Route Handlers (`src/app/api/**/route.ts`)
- **Database**: PostgreSQL + Prisma ORM
- **Caching**: Redis via `ioredis` (see `src/services/cache`)
- **Validation**: `zod`
- **Auth**: cookie/session based (see `src/app/api/auth/*`, `src/lib/sessionUser`, `src/lib/requireAdmin`)

---

## Pages / sections created or updated

### Public site

- **Home**: “Trending Products” updated to pull real products from the database and display them in a smooth marquee slider.
  - File: `src/components/home/TrendingProducts.tsx`
- **Products page**: renders product cards from DB (active products only).
  - File: `src/app/products/page.tsx`
  - Uses: `src/lib/listProducts.ts`, `src/components/products/ProductCard.tsx`
- **Support page**: rebuilt to match the provided design reference (two-column layout: feature list + contact form).
  - File: `src/app/support/page.tsx`
- **Terms page**: built with full Terms content, sticky section navigation, section anchors, neon effect on *specific* section titles only, and “Export to PDF” (print-to-PDF).
  - File: `src/app/terms/page.tsx`

### Settings / Admin area

- **Settings sidebar**: added a **Dashboard** link under Profile.
  - File: `src/components/settings/SettingsSidebar.tsx`
- **Settings dashboard**: created analytics view for:
  - products added per month (last 12 months)
  - unique clients who purchased per month (paid orders, last 12 months)
  - stock table per product
  - File: `src/app/settings/dashboard/page.tsx`
- **Products management**: dashboard UI for creating/editing/deleting products, toggling active status, managing stock quantity, and uploading product images.
  - File: `src/components/settings/products/ProductsManagement.tsx`

### Navigation updates

- **Top navbar**: replaced “Status” with “Terms” and added route for `/terms`.
  - File: `src/components/hero/TopNav.tsx`
  - Terms route: `src/app/terms/page.tsx`

---

## Components changed / added (high-signal)

- `src/components/settings/products/ProductsManagement.tsx`
  - Create/Edit modal expanded with:
    - **Active toggle**
    - **Stock quantity input**
    - Product image **upload flow** + preview
  - Dashboard table expanded with:
    - **Status** (Active/Hidden)
    - **Stock qty**
    - **Stock status** pill (In stock / Out of stock)
  - UX fixes:
    - Modal layout/overflow fixes (responsive, no horizontal overflow)
    - Body scroll lock while modal is open
    - Themed scrollbar for the modal content (`.modal-scroll`)
    - Modal rendered in a top-level **portal** with a very high `z-index` to avoid being hidden by the navbar
- `src/components/home/TrendingProducts.tsx`
  - Uses the **same marquee animation** pattern as the Reviews section to show all products smoothly.
- `src/components/products/ProductCard.tsx`
  - Availability badge now reflects stock (In stock / Out of stock)
  - Button disables when product is out of stock
- `src/components/hero/TopNav.tsx`
  - “Terms” nav item replaced “Status”
- `src/components/settings/SettingsSidebar.tsx`
  - Added “Dashboard” nav item under Profile

---

## Database schema (Prisma)

Primary models used by the work completed:

### `Product`

File: `prisma/schema.prisma`

Key fields:

- `title` (unique)
- `description`
- `priceCents`, `currency`
- `rating`
- `imageUrl`
- `active` (boolean)
  - **If active**: eligible to show to customers
  - **If inactive**: hidden from customer-facing lists
- `stockQty` (int)
- `stockStatus` (enum: `IN_STOCK` | `OUT_OF_STOCK`)
  - **Derived from stockQty** by API logic (kept in sync)

### `Order` / `OrderItem`

Used for dashboard analytics:

- Monthly unique purchasing clients is computed from **PAID** orders.

### `User`

Used for admin gating (`requireAdmin()`).

### `PanelLicense` / `LicenseDevice`

License validation exists and is used by `/api/licenses/verify` and related routes.

#### Migrations applied

- Added `active` on `Product`
- Added `stockQty` + `stockStatus` on `Product`

---

## APIs / routes used or updated

### Product CRUD

- `GET /api/products`
  - Admin: returns all products (active + inactive)
  - Public: returns only active products
- `POST /api/products` (admin only)
  - Creates product
  - Ensures `stockStatus` is consistent with `stockQty`
- `GET /api/products/[id]`
- `PATCH /api/products/[id]` (admin only)
  - Updates product fields
  - If `stockQty` changes, `stockStatus` is recalculated automatically
- `DELETE /api/products/[id]` (admin only)

Files:

- `src/app/api/products/route.ts`
- `src/app/api/products/[id]/route.ts`

### Image upload

- `POST /api/uploads/product-image` (admin only)
  - Stores image bytes under `public/uploads/products/*`
  - Returns a public URL: `/uploads/products/<file>`
  - **Windows URL fix**: URL is constructed with POSIX separators to avoid backslashes breaking image rendering

File:

- `src/app/api/uploads/product-image/route.ts`

### License verification (existing functionality referenced)

- `POST /api/licenses/verify`
  - Validates panel licenses; supports admin `dryRun` and optional secret header protection

File:

- `src/app/api/licenses/verify/route.ts`

---

## Product management system details

### Public visibility (Active logic)

- `active = true` → product is visible to customers.
- `active = false` → product is hidden from customer-facing product lists.

Where enforced:

- `src/lib/listProducts.ts` (default behavior returns active-only)
- `GET /api/products` uses `requireAdmin()` to decide whether to include inactive products

### Stock management

- Admin sets `stockQty` in the product modal.
- API keeps `stockStatus` consistent:
  - if `stockQty > 0` → `IN_STOCK`
  - else → `OUT_OF_STOCK`

Customer UI:

- `ProductCard` shows availability and disables the “View/Unavailable” button.
- Home marquee badge shows `IN STOCK` / `OUT OF STOCK`.

---

## Image upload details (what was fixed)

Issue:

- On Windows, using `path.join()` for URL paths can produce backslashes (`\`) which break image URLs.

Fix:

- The upload route now uses POSIX path joining for the returned URL and uses a normal filesystem path for saving:
  - Saved to: `public/uploads/products/`
  - Returned URL: `/uploads/products/<filename>`

File:

- `src/app/api/uploads/product-image/route.ts`

---

## UI/UX improvements and bug fixes (high-impact)

- **Homepage trending products** now reflect real DB products and show all items in a smooth marquee animation (same pattern as Reviews).
- **Admin products table** now includes:
  - Active/Hidden toggle
  - Stock quantity
  - Stock status pill
- **Edit/Create product modal** fixes:
  - Prevents background scrolling when open
  - Scrolls only within the modal content when needed
  - Themed scrollbar for dark UI
  - Rendered via **portal** to `document.body` with high z-index to avoid being hidden behind the fixed navbar
  - Layout fixes to avoid horizontal overflow and keep all inputs within the modal
- **Support page** rebuilt to match a modern “contact” design reference and uses purple check icons.
- **Terms page** built with content, section navigation, anchor links, scoped neon effect on specific section titles, and export to PDF (print).

---

## Current project structure (high-level)

- `prisma/`
  - `schema.prisma` — DB schema
  - `migrations/` — applied schema migrations
  - `seed.ts` — seed data (admin user + sample products; includes stock fields)
- `src/app/`
  - `api/` — backend routes (products, uploads, licenses, auth, admin, etc.)
  - `products/` — customer catalog
  - `support/` — support/contact page
  - `terms/` — terms page
  - `settings/` — settings area + dashboard
- `src/components/`
  - `home/` — home sections (TrendingProducts, ReviewsMarquee, background)
  - `products/` — product cards
  - `settings/` — sidebar, product management, users, licenses
  - `hero/TopNav.tsx` — main navbar
- `src/lib/`
  - `prisma.ts` — Prisma client
  - `listProducts.ts` — shared product listing + caching, typed select
  - `requireAdmin.ts` — admin gate helper

---

## How the project works overall (end-to-end)

1. **Admin** signs in and manages products in Settings → Products.
2. Product changes go through **API routes** (`/api/products`, `/api/products/[id]`).
3. Product images are uploaded via `/api/uploads/product-image`, saved under `public/uploads/products`, and stored as `imageUrl`.
4. Public product pages (home/products) call `listProducts()` which:
   - filters by `active = true`
   - returns typed fields including stock
   - caches results briefly (Redis) for performance
5. Dashboard analytics (`/settings/dashboard`) queries Prisma directly to:
   - aggregate products created per month
   - aggregate unique purchasers per month from paid orders
   - list product stock

---

## Notes / known items

- **PDF export** on Terms uses `window.print()` (browser print dialog → “Save as PDF”). This is the standard lightweight approach without adding heavy PDF generation dependencies.
- Prisma client generation can fail on Windows with `EPERM rename ... query_engine...` if the dev server is running. Stopping `next dev` before running `prisma generate` resolves it.

