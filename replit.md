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
Dark-themed Turkish gaming e-commerce store (Tekden Gaming). Brand: #00ff41 neon green, Orbitron headings, clip-path angular corners. Features:
- Homepage with animated CSS hero (neon green/red gaming aesthetic), featured products, categories, new arrivals, ready systems
- Product listing page with sidebar filters (category, dual-handle PriceRangeSlider, brand checkboxes, sort). PriceRangeSlider is a CSS-only dual-thumb component with preset buttons.
- Product detail page with 3-tab UI (TEKNİK ÖZELLİKLER / YORUMLAR / KARGO & GARANTİ), Framer Motion animated tab indicator, sticky ATC bar, price alert modal, shipping countdown, wishlist, compare, bundle offer, recently viewed
- Categories page
- Cart page with session-based cart (localStorage UUID)
- Order tracking page
- Admin panel (`/admin`) — full enterprise system:
  - Dashboard with KPI metrics and revenue chart
  - Orders tab with detail modal, status update, InvoiceModal (print/PDF-style fatura)
  - Products tab with CRUD
  - Customers tab with profile modal (KPI cards, credit bar, order history)
  - Analytics tab
  - Notifications system (bell icon, mark read, live polling)
  - Export orders as CSV
- Framer Motion animations throughout

### API Server (`artifacts/api-server`) — preview path: `/api`
Express 5 REST API backed by PostgreSQL.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Schema

- `categories` — product categories (id, name, slug, description, imageUrl)
- `products` — gaming hardware products (id, name, slug, price, originalPrice, imageUrl, categoryId, brand, rating, reviewCount, stock, featured, newArrival, isReadySystem, specs jsonb)
- `cart_items` — shopping cart items (id, sessionId, productId, quantity)

## API Endpoints

- `GET /api/categories` — list categories with product counts
- `GET/POST /api/products` — list/create products (filters: category, featured, newArrival, search, minPrice, maxPrice, sort)
- `GET/PUT/DELETE /api/products/:id` — product CRUD
- `GET/POST /api/cart` — get/add to cart (session-based)
- `DELETE /api/cart/:itemId` — remove cart item
- `GET /api/store/summary` — store stats
- `GET /api/store/featured` — featured products
- `GET /api/store/new-arrivals` — new arrivals
- `GET /api/store/popular` — popular products
- `GET /api/store/ready-systems` — pre-built gaming PCs

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
