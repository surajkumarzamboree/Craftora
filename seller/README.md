# Craftora — Seller Studio

**Craftora Seller Studio** is the dedicated artisan portal for independent craftspeople, woodworkers, potters, and boutique handmade creators on the Craftora Handmade Marketplace (BCA BCSP-064 Academic Project).

Running on: `http://localhost:4001`
Backend REST API: `http://localhost:8080/api/v1`

---

## Technical Stack

- **Framework:** Next.js 15.1 (App Router)
- **UI Engine:** React 19
- **Type Safety:** TypeScript 5.7 (Strict Mode)
- **Styling:** Tailwind CSS 3.4 (Artisan Warm Ivory Design System)
- **State & Caching:** TanStack React Query v5
- **HTTP Client:** Axios with CSRF & Session credentials (`withCredentials: true`)
- **Data Visualization:** Recharts
- **Icons:** Lucide React
- **Toast Notifications:** Sonner
- **Testing:** Vitest (Unit/Component), Playwright (E2E Smoke)

---

## Core Feature Modules

1. **Artisan Registration & Onboarding (`/register`, `/verification`)**
   - 3-Step guided onboarding: Personal Credentials, Shop Story & Brand, Workshop Location & Shipping Origin.
   - Real-time verification gate handling `PENDING`, `APPROVED`, `REJECTED` (with curator feedback), and `SUSPENDED` account states.

2. **Artisan Dashboard (`/dashboard`)**
   - Live KPI telemetry: Gross Sales (INR ₹), Total Units Sold, Active Catalog Products, Low Stock Alerts (<= 5 units).
   - 30-Day Recharts Sales Trend visualization.
   - Actionable workbench shortcuts and Recent Orders ledger.

3. **Product Catalog (`/products`, `/products/new`, `/products/[id]/edit`)**
   - Full catalog management with search, category filtering, and status tabs (`ALL`, `APPROVED`, `UNDER REVIEW`, `DRAFTS`, `NEEDS REVISION`).
   - Draft creation, multi-field craftsmanship storytelling, and multi-photo uploads (`JPEG`, `PNG`, `WEBP`) with primary thumbnail designation.
   - One-click submission for administrator curation review.

4. **Inventory Management (`/inventory`)**
   - Dedicated stock management table with low-stock threshold alerting (<= 5 units).
   - Inline quick-adjust controls (`+`, `-`, or numeric entry) with batched save actions.

5. **Multi-Seller Line-Item Order Fulfillment (`/orders`, `/orders/[id]`)**
   - Multi-seller line-item isolation: Sellers strictly see and fulfill their own handmade goods.
   - Step-by-step fulfillment progression: `PENDING` -> `PROCESSING` (Packaging) -> `SHIPPED` (Dispatched) -> `DELIVERED`.
   - Complete audit lifecycle history and customer shipping coordinates.

6. **Earnings & Payouts (`/earnings`)**
   - Gross revenue vs transparent 10% platform facilitation fee breakdown.
   - Automated weekly payout settlement explanations.
   - Daily sales transaction ledger.

7. **Exportable Reports (`/reports`)**
   - Sales Reports, Product Performance, and Orders Manifest tables.
   - Single-click CSV data export for accounting and tax filing.

8. **Shop Profile & Account Settings (`/shop`, `/settings`)**
   - Studio brand identity, bio story, workshop location, and studio emblem logo upload.
   - Personal credentials management and secure password change.

---

## Available Scripts

```bash
# Start development server on port 4001
npm run dev

# Run Vitest automated unit and component tests
npm run test

# Typecheck TypeScript codebase
npm run typecheck

# Run Playwright E2E smoke tests
npm run test:e2e

# Production build
npm run build

# Start production server on port 4001
npm run start
```
