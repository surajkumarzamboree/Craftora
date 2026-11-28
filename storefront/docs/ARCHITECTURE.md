# Architecture & Implementation Strategy

## 1. System Topology & Ecosystem
Craftora operates across four cooperating services:
- **Backend API (`http://localhost:8080/api/v1`)**: PHP 8.6 + MySQL 8.4 LTS custom OOP micro-framework.
- **Admin Panel (`http://localhost:4010`)**: Next.js 15 moderation and oversight platform.
- **Seller Studio (`http://localhost:4001`)**: Next.js 15 artisan inventory and fulfillment suite.
- **Customer Storefront (`http://localhost:4002`)**: Next.js 15 App Router customer discovery and checkout application.

## 2. Storefront App Router Structure
```
storefront/src/app/
├── layout.tsx                  # Global HTML wrapper, AnnouncementBar, Header, Footer, Toaster, CartDrawer
├── page.tsx                    # Editorial Homepage (Hero, Guilds, Featured Crafts, Story, New Arrivals)
├── products/
│   ├── page.tsx                # Catalog with multi-facet filters, sorting, search, pagination
│   └── [slug]/page.tsx         # Detailed Product View (Gallery, Artisan details, Quantity, Add to Bag)
├── categories/
│   ├── page.tsx                # Craft Category Index
│   └── [slug]/page.tsx         # Category-specific Catalog
├── shops/
│   └── [slug]/page.tsx         # Dedicated Artisan Workshop Profile & Approved Products
├── search/
│   └── page.tsx                # Dedicated Product & Artisan Search Results
├── about/
│   └── page.tsx                # Academic BCSP-064 Project Story & Artisan Mission
├── login/
│   └── page.tsx                # Patron Login with Demo Quick-Fill Buttons
├── register/
│   └── page.tsx                # Customer Registration
├── cart/
│   └── page.tsx                # Full Shopping Bag with Multi-Seller Grouping
├── checkout/
│   ├── page.tsx                # Transactional Checkout Flow (Address, Notes, Idempotency)
│   └── payment/page.tsx        # Simulated Online Gateway (Card, UPI, Netbanking)
├── orders/
│   └── success/[id]/page.tsx   # Order Confirmation & Patron Gratitude
└── account/
    ├── page.tsx                # Patron Dashboard & Recent Purchases
    ├── addresses/page.tsx      # Delivery Address Management (CRUD + Default)
    ├── orders/
    │   ├── page.tsx            # Order History List
    │   └── [id]/page.tsx       # Line-Item Fulfillment Tracking & Order Timeline
    └── settings/page.tsx       # Personal Profile & Password Security
```

## 3. Data & State Management
- **TanStack Query v5**: Handles remote caching, server-state deduplication, background invalidation, and query retries.
- **Cart Context (`cartContext.tsx`)**: Synchronizes cart additions, quantity modifications, and deletions directly with backend `POST /api/v1/cart/items`, `PATCH /api/v1/cart/items/{id}`, and `DELETE /api/v1/cart/items/{id}`.
- **Auth Context (`authContext.tsx`)**: Restores active session via `/auth/me`, ensures `CUSTOMER` role enforcement, and manages dynamic CSRF token refresh.
