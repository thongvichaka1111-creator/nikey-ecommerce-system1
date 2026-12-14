# Nikey — Clothing & Footwear E-Commerce Management System

Bilingual **Khmer / English** clothing & footwear store for Phnom Penh, Cambodia.
Customers shop in Khmer or English; staff run the whole business — products,
orders, delivery, returns, finance, users and reports — from one admin panel.

> **Payments are staff-verified, not automatic.** Customers pay by Cash on
> Delivery, ABA / KHQR, ACLEDA or card and upload a payment proof at checkout;
> Cashier / Finance staff verify it in the admin panel. **There is no live
> payment gateway in this codebase** — never describe one to customers.

## Design system

| Token | Value |
| --- | --- |
| Near-black (`ink`) | `#0E0E0E` |
| Off-white (`paper`) | `#F7F7F3` |
| Green (`accent`) | `#059669` |
| Muted text | `#6B7280` |
| Border (`line`) | `#E5E5E0` |

- **Fonts:** Archivo (English) + Kantumruy Pro (Khmer, line-height 1.7, no
  letter-spacing), loaded with `next/font/google` in `src/app/layout.tsx`.
- **Layout:** 1280px max-width container; sticky header 72px shrinking to
  60px on scroll; announcement bar with `WELCOME10` (10% off) + free
  standard delivery on orders over $75.
- **Components:** buttons 44–48px high, cards radius 12px, large images
  radius 20px, pill chips. Shared `.btn` / `.input` / `.card` / `.chip`
  utilities live in `src/app/globals.css` and mirror the tokens in
  `tailwind.config.ts` — change a token in both places.

## Tech stack

- **Next.js 14.2** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS 3.4** + PostCSS + Autoprefixer
- **Prisma 5** + **PostgreSQL** (database)
- **NextAuth-style JWT sessions** (`jose`, `bcryptjs` password hashing)
- **Vitest** for tests
- Product photos are local files under `public/images/` and uploads under
  `public/uploads/` — no external image host is required.

## Run it locally (8 steps)

Prerequisites: **Node.js 18+** (Node 20 LTS recommended) and a running
**PostgreSQL** server (local install, Docker, or a hosted database).

```bash
# 1. Extract the ZIP, then enter the project folder
cd nikey-ecommerce-system

# 2. Install dependencies (also runs `prisma generate` automatically)
npm install

# 3. Copy the example env file and fill in YOUR OWN values
cp .env.example .env
```

**4. Edit `.env`** — set `DATABASE_URL` to your PostgreSQL database.
Use placeholders only; never paste a real password into a chat or a
shared file:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/nikey?schema=public"
NEXTAUTH_SECRET="generate-a-long-random-string-and-paste-it-here"
NEXTAUTH_URL="http://localhost:3000"
```

> Generate the secret with `openssl rand -base64 32` (macOS/Linux) or any
> random-string generator. `.env` is git-ignored — never commit it.

```bash
# 5. Create the database tables
npx prisma migrate dev

# 6. Seed demo data: 12 roles, 12 categories, 51 products, WELCOME10
npm run db:seed

# 7. Start the dev server
npm run dev

# 8. Open http://localhost:3000
```

Other useful commands: `npm run build` (generates the Prisma Client, then
builds), `npm start` (run the production build), `npm run db:studio`
(browse the database in Prisma Studio), `npm test` (Vitest).

## Demo accounts

Change every password after first login. Set `SEED_ADMIN_PASSWORD` in
`.env` to override the admin password before seeding.

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | `super@nikey.shop` | `Admin@123` |
| Admin | `admin@nikey.shop` | `Admin@123` |
| Inventory Staff | `inventory@nikey.shop` | `Staff@123` |
| Sales Staff | `sales@nikey.shop` | `Staff@123` |
| Delivery Staff | `delivery@nikey.shop` | `Staff@123` |
| Support Staff | `support@nikey.shop` | `Staff@123` |
| Marketing Manager | `marketing@nikey.shop` | `Staff@123` |
| Finance Manager | `finance@nikey.shop` | `Staff@123` |
| Warehouse Staff | `warehouse@nikey.shop` | `Staff@123` |
| Supplier Manager | `supplier@nikey.shop` | `Staff@123` |
| Cashier | `cashier@nikey.shop` | `Staff@123` |
| Content Staff | `content@nikey.shop` | `Staff@123` |
| Customer | `customer@nikey.shop` | `Shop@123` |

## What is included

### Storefront (customers)

- Home: hero **"Dress sharp. Move fast."**, Featured collection (8),
  Shop by category (all **12 categories**), New arrivals, benefits,
  promo banner, order-tracking shortcut.
- Shop with search and filters; product detail with size/colour variants —
  each variant has its **own SKU and stock** (apparel XS–XXL, footwear
  35–46).
- Cart, checkout with promo code **`WELCOME10` = 10% off**, free standard
  delivery on orders over **$75** (otherwise $2.50), order tracking by
  order code + phone, reviews, account/profile with photo upload and
  saved addresses.
- **51 starter products** across 12 categories: Men, Women, Kids, Sneakers,
  Sports Shoes, Casual Shoes, Formal Shoes, Sandals, Boots, Bags &
  Backpacks, Watches, Accessories.

### Admin (`/admin`) — 12 roles with RBAC

| Area | Who uses it |
| --- | --- |
| Dashboard, reports, audit log | Super Admin, Admin |
| Products, categories, image upload | Admin, Inventory, Content |
| Orders & payment verification | Admin, Sales, Cashier, Finance |
| Delivery | Delivery, Warehouse |
| Returns & refunds | Support, Finance |
| Finance | Finance, Admin |
| Users & roles | Super Admin, Admin |
| Suppliers | Supplier Manager, Inventory |
| Marketing (promos) | Marketing Manager |

## How to replace product photos

**Admin → Products → open a product → Upload image** (or use the Upload
image button in the product list). Accepts **JPEG, PNG or WebP up to
5 MB**. The new photo appears immediately in the shop, hero slider,
product page, cart, checkout and admin list. Existing photos stay
selectable — uploading replaces the photo for that product only.

Customers can also change their own photo: **Account → Profile →
Upload photo** (same formats, same 5 MB limit).

## Test the full journey

1. Register (or sign in as `customer@nikey.shop` / `Shop@123`).
2. Add products to the cart and check out with KHQR + upload a payment proof.
3. Sign in as Admin (`admin@nikey.shop` / `Admin@123`) → Orders → verify
   the payment → mark the order for delivery.
4. Sign in as Delivery Staff → mark it delivered.
5. As the customer, leave a review on the delivered product.

## Troubleshooting

### `@prisma/client did not initialize yet. Please run "prisma generate"`

The Prisma Client was never generated. Run `npx prisma generate`
(or just `npm install` — the `postinstall` script runs it automatically).
`npm run db:seed` also generates the client first.

### `Configuring Next.js via 'next.config.ts' is not supported`

Next.js 14.2 does not accept a TypeScript config file. This project
already uses **`next.config.mjs`** (same settings, ESM syntax) — do not
rename it back to `.ts`. `tailwind.config.ts` and `postcss.config.js`
are fine as-is; Tailwind/PostCSS load those themselves.

### `DATABASE_URL` missing / `Environment variable not found: DATABASE_URL`

You skipped step 3–4 above. Copy `.env.example` to `.env` in the project
root and set `DATABASE_URL`. Restart `npm run dev` after editing `.env`
— Next.js only reads it at startup.

### `P1001: Can't reach database server` (Prisma)

PostgreSQL is not running, or the host/port in `DATABASE_URL` is wrong.
Start PostgreSQL (e.g. `pg_ctl start`, the Postgres app, or
`docker start <container>`), then check you can connect with
`psql "postgresql://postgres:YOUR_PASSWORD@localhost:5432/nikey"`.
If the database `nikey` does not exist yet, create it:
`createdb nikey` (or `CREATE DATABASE nikey;` in `psql`).

### `P1000: Authentication failed against database server`

The username or password in `DATABASE_URL` is wrong. Check the password
you set when installing PostgreSQL, URL-encode special characters in it
(`@` → `%40`, `#` → `%23`, `/` → `%2F`), and make sure the user exists
and has rights on the `nikey` database.

### Dynamic route / slug conflict at build time

Two routes resolve to the same URL (for example a static segment and a
`[slug]` dynamic segment at the same level, or two dynamic segments
with the same parameter name). Next.js refuses to build. Rename one of
the conflicting folders so each URL pattern is unique, and keep
product/category URLs under their own prefixes (`/product/[slug]`,
`/shop?category=...`).

### `npm install` fails / `prisma generate` validation errors

Delete `node_modules` and `package-lock.json`, then run `npm install`
again. If Prisma reports schema validation errors, do not hand-edit the
generated client — fix `prisma/schema.prisma` formatting (one enum value
per line; `generator` / `datasource` blocks on multiple lines) and run
`npx prisma generate` again.

### Port 3000 already in use

Another dev server is running. Stop it, or start on another port:
`npx next dev -p 3001` (and set `NEXTAUTH_URL=http://localhost:3001`).

## Deploy (Vercel)

1. Create a PostgreSQL database (Vercel Postgres, Neon, Supabase, …).
2. In the Vercel project set `DATABASE_URL`, `NEXTAUTH_SECRET` and
   `NEXTAUTH_URL` (your production URL, e.g. `https://nikey.vercel.app`).
3. Deploy, then run once against production:
   `npx prisma migrate deploy && npm run db:seed`.

> Uploads are stored in `public/uploads/` on the server's disk. On
> serverless hosting that storage is ephemeral — use an object-storage
> bucket (e.g. Vercel Blob, S3) for uploads in production if you need
> them to survive redeploys.
