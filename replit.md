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
- Dashboard with KPI metrics (real DB stats via `/api/admin/stats`), revenue chart, live order feed, KPI targets (3M ₺ gelir, 60 sipariş, 150 ürün), quick actions (8 nav buttons + 3 CSV exports)
- **Analitik tab** (`AnalyticsTab.tsx`) — area/bar/line chart toggle, daily/weekly range, brand performance table, category breakdown, KPI summary strip (30-day window)
- **Finansal Rapor tab** (`FinancialReportTab.tsx`) — payment method pie chart, city revenue bar chart, status breakdown, coupon stats
- **KPI Raporu tab** (`KpiReportTab.tsx`) — 6 KPI cards (Aylık Gelir/Sipariş/Ürün/Rating/Newsletter/Yorumlar), radial overall score, category stock value bar chart, summary table with status badges; data from `/api/admin/kpi-report`
- **Stok Yönetimi tab** (`InventoryTab.tsx`) — bulk stock update, CSV export, multi-select, category/brand/status filters, table/card view
- **Envanter Raporu tab** (`InventoryReportTab.tsx`) — brand/category breakdown bar chart, low-stock list, summary KPIs
- Orders tab — CRUD, status update (all 43 seeded orders), InvoiceModal (PDF-style)
- Products tab — full CRUD, bulk price update (real DB)
- Categories tab — CRUD
- Coupons tab — full CRUD (real DB: TEKDEN10, GAMER5, RTX500, YENI15)
- Banners tab — CRUD with bannerType selector (hero/campaign/promo)
- Flash Sales tab — create/toggle/delete time-limited flash deals (real DB `flash_sales` table)
- Reviews tab — approve/reject/delete with filters (real DB)
- **Customers tab** — real DB (`customersTable`); profile modal fetches real orders by customer email via `/api/admin/orders?search=email`
- Newsletter tab — subscriber list with CSV export (real DB `newsletter` table)
- Quotes (PC teklif builder), Cargo tab (shipment tracking, DB `shipmentsTable`)
- Loyalty, Chat, RMA, Blog, Brand Pages, Content Blocks, Discount Rules tabs
- Settings tab (in-memory store config), Security tab, System tab (30+ API endpoint map)

### API Server (`artifacts/api-server`) — port 8080
Express 5 REST API backed by PostgreSQL.

## Database Schema

- `categories` — 17 product categories (GPU, CPU, RAM, Anakart, SSD, Kasa, Monitör, Periferiler, PSU, Hazır Sistem, Gaming Mouse, Gaming Klavye, Kulaklık, Mousepad & Aksesuar, Webcam & Yayın, Gaming Sandalye, Kontrolcü & Joystick)
- `products` — 150 gaming hardware products seeded via `extendedSeed.ts`; (id, name, slug, price, originalPrice, imageUrl, categoryId, brand, rating, reviewCount, stock, featured, newArrival, isReadySystem, specs jsonb)
- `cart_items` — shopping cart (sessionId, productId, quantity)
- `customers` — 6 B2B + B2C customer profiles seeded (code, type, email, creditLimit, balance)
- `quotes` — PC quote builder saved quotes
- `orders` — 43 seeded orders (TGM-001850 to TGM-001892), spread over last 44 days, total ~2.13M ₺ revenue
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
- `price_history` — per-product price change log (productId, price, originalPrice, changeType, note)
- `product_views` — per-session view events (productId, sessionId, viewedAt)
- `product_view_counts` — aggregate view counter per product (productId, viewCount, uniqueViewCount, lastViewedAt)
- `site_settings` — key-value store for admin-editable site config (22 default keys seeded: general, contact, shipping, finance, social, ui, inventory, system categories)
- `announcements` — admin-managed announcement bar messages (5 seeded; message, link, linkText, icon, color, bgColor, active, sortOrder)
- `bundle_deals` — admin-managed product bundles with pricing/discount (title, description, badge, productIds, discountType, discountPercent/Amount, accentColor, endsAt)
- `wishlist_items` — server-backed wishlist (sessionId, productId, priceAtAdd)

## Cyber UI Component Library (90 Components)

All located in `artifacts/gaming-store/src/components/Cyber*.tsx`. Key components integrated across pages:

**Home.tsx:** CyberFlashSaleBanner (Navbar), CyberGameShowcase, CyberTechNews, CyberTopSellers, CyberYouMightLike, CyberAIRecommend, CyberCountdown, CyberDealOfDay, CyberNewArrivals, CyberBrandShowcase, CyberFAQ, CyberCategoryShowcase, CyberTrustBadges

**Stats.tsx:** CyberTechNews, CyberTopSellers, CyberAnalyticsCard, CyberCategoryMenu, CyberPriceHistory, CyberRadarChart, CyberBenchmarkBar, CyberSpeedTest, CyberCompareWidget, CyberOrderTracker, CyberHeatBar, CyberSystemStatus, CyberTerminal

**Profile.tsx:** CyberCouponVault, CyberRecentlyViewed, CyberYouMightLike, CyberWallet, CyberPointsShop, CyberGamingStats, CyberWishlistPanel, CyberPriceDropAlert, CyberMilestoneTracker, CyberBadgeCollection, CyberInventoryGrid, CyberReferralPanel, CyberLoyaltyProgress

**Community.tsx:** CyberLeaderboard, CyberNotificationFeed, CyberBuildsShowcase

**AppLayout.tsx (global):** CyberScrollProgress, CyberChatBubble

**New Components (Sprint T006):** CyberSearchFilter, CyberAnalyticsCard (rewritten), CyberPriceHistory (rewritten), CyberCouponVault, CyberRecentlyViewed, CyberYouMightLike

## New Features (8-hour Sprint)

### Storefront Features
- **Search page** (`/search`) — full-text search with filters (category, brand, price range, min rating, **in-stock toggle**, sort), debounce, recent search history in localStorage, popular searches, animated results grid; in-stock filter chip shown in active filter tags
- **Bundle Deals section** — Home page section fetching active bundles from DB, countdown timers, "Add All to Cart" button
- **Most Viewed Products section** — Home page section showing real DB view counts, rank badges, animated cards
- **Price History Chart** — ProductDetail collapsible chart (7/30/90/all days) using recharts, change type badges, min/max/avg stats
- **Live Viewer Count** — ProductDetail shows "X kişi şu an inceliyor" with animated dots + total view count
- **View Tracking** — every product page visit fires POST /api/products/:id/view server-side (session-based, aggregate counter)
- **AnnouncementBar** — now fetches from `/api/announcements` (real DB), color-coded per announcement, animated slide transitions, dismiss button
- **SocialShare** (`SocialShare.tsx`) — WhatsApp, Twitter, Facebook, and link-copy share buttons on ProductDetail page (after Hızlı Satın Al button)
- **FlashSalesBanner** (`FlashSalesBanner.tsx`) — rotating flash sale deals on Home page with countdown timer + animated progress bar (fetches real DB flash_sales)
- **RecentlySoldTicker** (`RecentlySoldTicker.tsx`) — fixed-position bottom-left "just sold" live feed (fetches real featured products, rotates with 5.5s interval, animated progress bar, city/name/price)

### Admin Features
- **AnnouncementsTab** — full CRUD for announcement bar messages (color, icon, link, active toggle, sort order)
- **BundleDealsTab** — create/edit/delete product bundles, select products by ID, set discount type/amount/color/badge
- **SiteSettingsTab** — edit all 22+ site settings (general, contact, shipping, finance, social, ui, inventory, system) with toggle support
- **AnalyticsTab enhancement** — added "Most Viewed Products" table from real DB (view count data), **Conversion Funnel** (5-stage visual funnel: Page View → Product Detail → Cart → Checkout → Order Completed), **City Revenue bar chart** (fetches from `/api/admin/financial-report`, horizontal bar + ranked list with progress bars)

### New API Routes
- `GET /api/products/:id/views` — get view count for product
- `POST /api/products/:id/view` — track product view (upserts aggregate counter)
- `GET /api/admin/popular-products` — top 10 most viewed products (real DB)
- `GET /api/price-history/:productId` — price change history
- `GET /api/announcements` — active announcements (public)
- `GET/POST/PUT/DELETE /api/admin/announcements` — admin CRUD
- `GET /api/admin/site-settings` / `PUT /api/admin/site-settings` — admin settings management
- `GET /api/bundles` — active bundle deals (public, with full product details)
- `GET/POST/PUT/DELETE /api/admin/bundles` — admin bundle CRUD
- `GET /api/wishlist/:sessionId` — server-backed wishlist
- `POST /api/wishlist/:sessionId` — toggle wishlist item (add/remove)
- `DELETE /api/wishlist/:sessionId/:productId` — remove specific item
- `GET /api/admin/wishlist-stats` — most wishlisted products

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

- `GET /api/admin/stats` — dashboard KPIs (products, orders, revenue, categories, top products, low-stock)
- `GET /api/admin/analytics` — 30-day daily + 12-week revenue, brand stats, category breakdown
- `GET /api/admin/financial-report` — order revenue, payment breakdown, city ranking, coupon stats
- `GET /api/admin/inventory/report` — stock value by brand/category, low-stock list, summary
- `POST /api/admin/products/bulk-stock` — bulk stock update for selected product IDs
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
- `GET /api/admin/export/products|orders|customers` — CSV export (UTF-8 BOM, Content-Disposition attachment)
- `GET /api/admin/kpi-report` — KPI tracking: 6 KPIs (targets vs actual), stock health, category breakdown, growth vs last month
- `GET /api/admin/banners` — admin banner list
- `POST /api/admin/banners` — create banner
- `PUT /api/admin/banners/:id` — update banner
- `DELETE /api/admin/banners/:id` — delete banner
- `GET /api/admin/flash-sales` — admin flash sales
- `GET /api/admin/rma` — return/RMA list
- `GET /api/admin/loyalty` — loyalty points
- `GET /api/admin/chat/sessions` — live chat sessions
- `GET /api/admin/discount-rules` — discount rules

## Seed Data

`artifacts/api-server/src/routes/extendedSeed.ts` — runs on API server start, idempotent (onConflictDoNothing). Seeds:
- 18 categories (+ Soğutma Sistemi yeni eklendi)
- 150 products across all categories (GPU, CPU, RAM, Anakart, SSD, NVMe Gen4/Gen5, SATA, Monitör, Periferiler, PSU, Hazır Sistem, Gaming Mouse, Gaming Klavye, Kulaklık, Mousepad, Webcam, Gaming Sandalye, Kontrolcü, Kasa, Soğutma Sistemi, Stream/Content Creation)

Other seed data (orders=43, customers=6, coupons=4, brands, banners) is in `artifacts/api-server/src/routes/admin.ts` — also idempotent (checks for existing rows before inserting).

## Admin Token

Default token: `tekden2024admin` — stored in localStorage as `tg_admin_token`, passed as `X-Admin-Token` header.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only, uses `drizzle-kit push --force`)
