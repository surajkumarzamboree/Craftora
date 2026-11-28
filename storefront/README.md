# Craftora Customer Storefront

**Craftora** is an authentic, web-based handmade products selling platform developed as a BCA BCSP-064 academic project. The Customer Storefront provides a bespoke e-commerce experience for patrons discovering, shopping, and supporting independent artisan guilds across India.

## 🌟 Key Highlights

- **Framework**: Next.js 15.5 (App Router) + React 19 + TypeScript + Tailwind CSS
- **Design Philosophy**: Warm Artisan Editorial palette (Ivory `#FDFBF7`, Terracotta `#C85A32`, Deep Navy `#1E293B`, Sand `#F5EBE1`)
- **Port**: Dedicated on `http://localhost:4002`
- **State Management**: TanStack Query v5 + React Context for Cart and Auth
- **Security**: Session-cookie authentication (`withCredentials: true`), dynamic CSRF header rotation (`X-CSRF-Token`), role boundary enforcement (`CUSTOMER`)
- **Commerce Features**:
  - Live Product Discovery, Category Filtering, Price Filtering, Sorting, Dynamic Search
  - Slide-out Cart Drawer and Dedicated Bag Page with multi-seller grouping
  - Customer Address Management with default designation
  - Transactional Multi-seller Checkout with Idempotency Key protection (`X-Idempotency-Key`)
  - Payment Simulation Gateway (`DEMO_ONLINE` vs `CASH_ON_DELIVERY`)
  - Real-time Order Fulfillment & History Timeline Tracking (`PENDING` -> `PROCESSING` -> `SHIPPED` -> `DELIVERED`)
  - Self-service Order Cancellation before dispatch

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- Running PHP Backend at `http://localhost:8080/api/v1`

### Installation & Execution
```bash
# Install dependencies
npm install

# Run unit & component tests
npm run test

# Validate TypeScript
npm run typecheck

# Build optimized production bundle
npm run build

# Start production server on port 4002
npm run start
```

### Environment Configuration (`.env.local`)
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:4002
PORT=4002
```

## 🧪 Testing Suite
- **Vitest Unit & Component Tests**: `npm run test` (100% passing)
- **Playwright E2E Smoke Tests**: `npx playwright test` (100% passing)
- **Cross-Application Interoperability**: `node tests/cross_application_verification.js` (8/8 steps passing across 8080, 4010, 4001, and 4002)
