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

## Artifacts

### Gaming Store (`artifacts/gaming-store`) — preview path: `/`
Dark-themed Turkish gaming e-commerce store (Tekden Gaming). Brand: #00ff41 neon green, Orbitron headings, clip-path angular corners.

**Storefront Pages:**
- Homepage: animated CSS hero slider (real DB banners), featured products, categories, new arrivals, ready systems, campaign banners (real DB), newsletter subscribe form (saves to DB)
- Product listing page with sidebar filters (category, dual-handle PriceRangeSlider, brand checkboxes, sort)
- Product detail page with 3-tab UI (TEKNİK / YORUMLAR / KARGO), sticky ATC bar, price alert modal, wishlist, compare, recently viewed
- Categories page
- Cart + Checkout page (session-based UUID cart)
- Order tracking page (`/order-tracking`)
- Deals page (real coupons from DB)

**Admin Panel (`/admin`) — Enterprise System:**
- Dashboard with KPI metrics, revenue chart, live order feed
- Analytics tab with charts
- Orders tab with detail modal, status update, InvoiceModal (PDF-style)
- Products tab with full CRUD (create, edit, delete, bulk price update)
- Categories tab with CRUD
- Coupons tab with full CRUD (real DB)
- **Banners tab** — CRUD with bannerType (hero/campaign/promo) selector; seeds hero+campaign banners on first run
- **Flash Sales tab** — create/toggle/delete time-limited flash deals with countdown timers (real DB `flash_sales` table)
- Stock management tab
- **Reviews tab** — real DB reviews (approve/reject/delete, filters by rating/status/product)
- Customers tab (real DB)
- **Newsletter tab** — subscriber list with CSV export, toggle active/inactive (real DB `newsletter` table)
- Quotes (PC teklif builder)
- Cargo tab (shipment tracking)
- Settings tab (in-memory store config, announcements drive homepage ticker)
- Security tab
- System tab

### API Server (`artifacts/api-server`) — preview path: `/api`
Express 5 REST API backed by PostgreSQL.

## Database Schema

- `categories` — product categories
- `products` — gaming hardware (id, name, slug, price, originalPrice, imageUrl, categoryId, brand, rating, reviewCount, stock, featured, newArrival, isReadySystem, specs jsonb)
- `cart_items` — shopping cart (sessionId, productId, quantity)
- `customers` — B2B + B2C customer profiles (credit, balance, orders)
- `quotes` — PC quote builder saved quotes
- `orders` — customer orders (id TG-XXXXXX, items jsonb, status, coupon, shipping)
- `coupons` — discount coupons (code, type fixed/percent, minCartAmount, maxUsage, usageCount)
- `banners` — hero + campaign banners (bannerType: hero/campaign/promo, title, subtitle, badge, accentColor, ctaHref)
- `reviews` — product reviews (productId, reviewer, rating, title, body, verified, status pending/approved)
- `flash_sales` — time-limited flash sales (productId, discountPercent, durationHours, startsAt, endsAt, soldCount, targetStock)
- `newsletter` — email subscribers (email unique, source, active)

## Public API Endpoints

- `GET /api/categories` — list categories with product counts
- `GET /api/products` — list products (filters: category, featured, search, minPrice, maxPrice, sort, brand)
- `GET /api/products/:id` — product detail
- `GET /api/cart`, `POST /api/cart`, `DELETE /api/cart/:itemId` — cart CRUD
- `POST /api/orders` — create order
- `GET /api/order-tracking/:id` — public order tracking
- `GET /api/banners/:type` — banners by type (hero, campaign)
- `GET /api/flash-sales` — active flash sales
- `GET /api/coupons/public` — active coupon codes for storefront
- `POST /api/coupons/validate` — validate a coupon code
- `GET /api/settings` — public store settings (announcements, store info)
- `GET /api/reviews/:productId` — approved reviews for a product
- `POST /api/newsletter/subscribe` — subscribe to newsletter

## Admin Token

Default token: `tekden2024admin` — stored in localStorage as `tg_admin_token`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only, uses `drizzle-kit push --force`)
