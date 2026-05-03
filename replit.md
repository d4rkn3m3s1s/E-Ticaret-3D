# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + TanStack Query + wouter + Tailwind + Radix UI

## Artifacts

### Gaming Store (`artifacts/gaming-store`) — preview path: `/`
Dark-themed Turkish gaming e-commerce store (Tekden Gaming). Brand: #00ff41 neon green, Orbitron headings, clip-path angular corners.

**Storefront Pages:**
- Homepage: animated CSS hero slider (real DB banners), featured products, categories, new arrivals, ready systems, campaign banners (real DB), newsletter subscribe form (saves to DB), FlashDeal component (picks first discounted featured product)
- Product listing page with sidebar filters (category, dual-handle PriceRangeSlider, brand checkboxes, sort, rating, inStock, discountOnly) — server-side: category/featured/newArrival/isReadySystem/brand/search/price/sort; client-side: brands/price/rating/inStock/discount
- Product detail page with 3-tab UI (TEKNİK / YORUMLAR / KARGO), sticky ATC bar, price alert modal (saves to DB), wishlist, compare, recently viewed
- Categories page, Cart + Checkout page (session-based UUID cart, real coupon validation via API), Order tracking page, Deals page

**Admin Panel (`/admin`) — Enterprise System:**
- Default token: `tekden2024admin` (localStorage `tg_admin_token`)
- Dashboard with KPI metrics (real DB stats via `/api/admin/stats`), revenue chart, live order feed
- Orders tab — CRUD, status update, InvoiceModal (PDF-style)
- Products tab — full CRUD, bulk price update (real DB)
- Categories tab — CRUD
- Coupons tab — full CRUD (real DB: TEKDEN10, GAMER5, RTX500, YENI15)
- Banners tab — CRUD with bannerType selector (hero/campaign/promo)
- Flash Sales tab — create/toggle/delete time-limited flash deals (real DB `flash_sales` table)
- Reviews tab — approve/reject/delete with filters (real DB)
- **Customers tab** — real DB (`customersTable`); profile modal fetches real orders by customer email via `/api/admin/orders?search=email`
- Newsletter tab — subscriber list with CSV export (real DB `newsletter` table)
- Quotes (PC teklif builder), Cargo tab (shipment tracking, DB `shipmentsTable`)
- Settings tab (in-memory store config), Security tab, System tab

### API Server (`artifacts/api-server`) — port 8080
Express 5 REST API backed by PostgreSQL.

## Database Schema

- `categories` — 10 product categories seeded on first run
- `products` — 37 gaming hardware products seeded on first run; (id, name, slug, price, originalPrice, imageUrl, categoryId, brand, rating, reviewCount, stock, featured, newArrival, isReadySystem, specs jsonb)
- `cart_items` — shopping cart (sessionId, productId, quantity)
- `customers` — 6 B2B + B2C customer profiles seeded (code, type, email, creditLimit, balance)
- `quotes` — PC quote builder saved quotes
- `orders` — 12 sample orders seeded (id TGM-XXXXXX, items jsonb, status, coupon, shipping)
- `coupons` — discount coupons (code, type fixed/percent, minCartAmount, maxUsage, usageCount)
- `banners` — hero + campaign banners (bannerType: hero/campaign/promo)
- `reviews` — product reviews (productId, reviewer, rating, title, body, verified, status pending/approved)
- `flash_sales` — time-limited flash sales
- `newsletter` — email subscribers (email unique, source, active)
- `shipments` — cargo shipments (id, trackingNumber, carrier, orderId, status, events jsonb, cost)
- `brands` — gaming brand profiles (slug, name, logo, coverColor, heroText, featured)
- `price_alerts` — user price alert registrations (productId, email, targetPrice)
- `stock_notifications` — out-of-stock restock notifications
- `content_blocks` — CMS-style content blocks
- `brand_pages` — custom brand page configs

## Public API Endpoints

- `GET /api/categories` — list categories with product counts
- `GET /api/products` — list products (filters: category, featured, newArrival, isReadySystem, brand, search, minPrice, maxPrice, sort, limit, offset)
- `GET /api/products/:id` — product detail
- `GET /api/cart`, `POST /api/cart`, `DELETE /api/cart/:itemId` — cart CRUD
- `POST /api/orders` — create order
- `GET /api/order-tracking/:id` — public order tracking
- `GET /api/banners` — all active banners
- `GET /api/banners/:type` — banners filtered by type (hero, campaign)
- `GET /api/flash-sales` — active flash sales
- `GET /api/coupons/public` — active coupon codes for storefront
- `POST /api/coupons/validate` — validate a coupon code
- `GET /api/settings` — public store settings (announcements, store info)
- `GET /api/reviews/:productId` — approved reviews for a product
- `POST /api/newsletter/subscribe` — subscribe to newsletter
- `GET /api/brands` — all active brands
- `GET /api/brands/:slug` — brand detail + brand's products
- `GET /api/recommendations/:productId` — same-category, same-brand, trending products
- `POST /api/price-alerts` — register price alert
- `GET /api/delivery-estimate` / `POST /api/delivery-estimate` — cargo delivery estimate
- `GET /api/healthz` — health check

## Admin API Endpoints (require X-Admin-Token header)

- `GET /api/admin/stats` — dashboard KPIs (products, orders, revenue, categories, top products)
- `GET /api/admin/orders` — orders (filters: status, search by name/email/id)
- `PATCH /api/admin/orders/:id/status` — update order status
- `GET /api/admin/orders/:id` — order detail
- `GET /api/admin/customers` — customers (filters: search, type)
- `POST /api/admin/customers` — create customer
- `PUT /api/admin/customers/:id` — update customer
- `DELETE /api/admin/customers/:id` — delete customer
- `POST /api/admin/customers/:id/balance` — credit/debit balance
- `GET /api/admin/cargo/shipments` — list shipments
- `POST /api/admin/cargo/shipments` — create shipment
- `PATCH /api/admin/cargo/shipments/:id/status` — update shipment status
- `GET /api/admin/cargo/track/:trackingNumber` — track shipment
- `GET /api/admin/export/products|orders|customers` — CSV export

## Seed Data

`artifacts/api-server/src/routes/seed.ts` — runs on API server start, idempotent (skips if categories already exist). Seeds:
- 10 categories (GPU, CPU, RAM, Anakart, SSD, Kasa, Monitör, Periferiler, PSU, Hazır Sistem)
- 37 products across all categories
- 5 banners (hero + campaign)

Other seed data (orders, customers, coupons, brands) is in `artifacts/api-server/src/routes/admin.ts` — also idempotent.

## Admin Token

Default token: `tekden2024admin` — stored in localStorage as `tg_admin_token`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only, uses `drizzle-kit push --force`)
