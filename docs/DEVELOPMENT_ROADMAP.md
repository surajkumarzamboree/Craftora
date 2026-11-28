# Craftora — Development Roadmap

## Project Overview

Craftora is a web-based handmade products selling platform built using PHP 8.6+ and MySQL 8.4 LTS, developed for the BCA academic project BCSP-064. The platform provides a centralized, role-segregated marketplace for independent artisans, small businesses, and customers.

---

## Phase Breakdown

```
+--------------------------------------------------------------------------+
|  PHASE 1: COMPLETE PRODUCTION-QUALITY BACKEND (Current Phase)           |
|  - Custom PHP MVC micro-framework (Strictly OOP, PSR-4, PSR-12)          |
|  - 17 MySQL tables, 17 migrations, seeders with realistic handmade data  |
|  - Multi-seller shopping cart & checkout engine with deadlock protection |
|  - Role-based access control (Admin, Seller, Customer, Public)           |
|  - Secure session-based authentication & CSRF defense                    |
|  - CSV reporting with formula injection defense & OpenAPI 3.0 docs       |
+--------------------------------------------------------------------------+
                                    │
                                    ▼
+--------------------------------------------------------------------------+
|  PHASE 2: STOREFRONT WEB APPLICATION (Port 4002)                        |
|  - Customer shopping experience, artisan storytelling, product discovery |
|  - Dynamic category navigation, fuzzy search, facet filtering            |
|  - Interactive cart drawer, guest-to-customer checkout transition        |
|  - Customer order tracking, address book, profile management             |
|  - Visual polish following the Craftora Design System (Anti-AI-slop)    |
+--------------------------------------------------------------------------+
                                    │
                                    ▼
+--------------------------------------------------------------------------+
|  PHASE 3: SELLER PORTAL (Port 4001)                                     |
|  - Artisan onboarding, KYC business document submission & shop setup    |
|  - Product catalog management, rich multi-image gallery upload           |
|  - Real-time inventory adjustments and low-stock alerts                  |
|  - Order item fulfillment workflows (Accept, Pack, Dispatch, Track)      |
|  - Sales analytics, revenue charts, earnings summaries, and CSV export   |
+--------------------------------------------------------------------------+
                                    │
                                    ▼
+--------------------------------------------------------------------------+
|  PHASE 4: ADMINISTRATOR CONTROL CENTER (Port 4000)                      |
|  - Platform-wide executive dashboard, KPIs, platform GMV & commissions   |
|  - Seller verification audit desk (Approve / Reject with feedback)       |
|  - Product moderation queue (Approve / Reject handmade listings)         |
|  - Category hierarchy management with SEO slugs and banner imagery       |
|  - Customer management, order oversight, financial adjustment logs       |
|  - CSV sales & platform tax reporting with automated date range filters  |
+--------------------------------------------------------------------------+
```

---

## Phase 1: Complete Backend (Done)

- [x] Environment configuration & compatibility verification (PHP 8.6, MySQL 8.4).
- [x] High-performance database architecture with 17 InnoDB tables, foreign keys, and indexes.
- [x] 17 numbered, reversible migration files with idempotency tracking (`schema_migrations`).
- [x] Realistic seeders generating 1 Admin, 4 Sellers, 5 Customers, 8 Categories, 23 Products, and 5 multi-item orders.
- [x] Modular service container, router, request/response cycle, and PSR-12 code standards.
- [x] Role-Based Access Control middleware pipeline (`AuthMiddleware`, `AdminMiddleware`, `SellerMiddleware`, `CustomerMiddleware`, `ApprovedSellerMiddleware`).
- [x] Secure session management with `craftora_session` HTTP-only, SameSite cookies, session fixation rotation, and idle timeouts.
- [x] Multi-seller transactional checkout engine with row-level locking (`SELECT ... FOR UPDATE`), server-side price recalculation, and stock reservation.
- [x] Independent seller item fulfillment state machine and automatic parent order aggregation.
- [x] Administrative and seller dashboard metrics, platform reports, and CSV export with spreadsheet formula injection protection.
- [x] 21 unit, feature, and integration tests with 100% pass rate.
- [x] OpenAPI 3.0.3 specification, Postman collection, ER diagrams, and technical documentation.

---

## Phase 2: Customer Storefront (Port 4002)

### Target Delivery
- Single Page Application (SPA) or server-rendered storefront.
- Port: `4002`.
- Integrates with: `http://localhost:8080/api/v1/marketplace/...` and `.../customer/...`.

### Key Modules & Capabilities
1. **Homepage & Artisan Showcase:**
   - Hero banner featuring artisanal craft traditions (pottery, handloom, woodcraft).
   - "Curated Collections" and "Meet the Artisans" spotlight sections.
2. **Catalog & Discovery:**
   - Category navigation with subcategory badges.
   - Live search with debounced typing.
   - Price range, category, and artisan filter facets.
   - Sort options: newest, price low-to-high, price high-to-low.
3. **Product Detail Page (PDP):**
   - High-resolution image gallery with thumbnail preview.
   - Artisan bio card ("Handcrafted by [Shop Name], [City]").
   - Stock status indicator (e.g. "Only 3 left in stock - Handcrafted in small batches").
   - Detailed craft specifications (materials used, care instructions, dimensions).
4. **Shopping Cart & Checkout Flow:**
   - Slide-out cart drawer showing multi-seller items with seller origin grouping.
   - Shipping address picker / adder.
   - Simulated payment selector (COD, Mock UPI, Mock Card, Mock Net Banking).
   - Instant order confirmation screen with order summary and tracking ID.
5. **Customer Account Portal:**
   - Order history with status timelines (Pending -> Processing -> Shipped -> Delivered).
   - Saved shipping addresses manager.
   - Account settings and profile management.

---

## Phase 3: Seller Portal (Port 4001)

### Target Delivery
- Dedicated merchant portal for registered artisans.
- Port: `4001`.
- Integrates with: `http://localhost:8080/api/v1/seller/...`.

### Key Modules & Capabilities
1. **Onboarding & Verification Center:**
   - Store profile editor (store name, bio, craft specialty, banner/avatar upload).
   - Identity and business document upload for verification.
   - Live verification status indicator (Pending Review, Approved, Rejected with feedback).
2. **Product Catalog Manager:**
   - Multi-step product creation wizard with draft auto-saving.
   - Drag-and-drop image uploader with preview and primary image selector.
   - Real-time inventory updater and batch stock replenishment.
   - Listing status indicators (Active, Inactive, Moderation Pending, Rejected).
3. **Fulfillment Desk:**
   - Order pipeline view (New Orders, Ready to Pack, Shipped, Delivered, Cancelled).
   - Per-item action triggers: "Accept Order", "Mark Shipped" (with courier name & tracking URL), "Mark Delivered".
4. **Seller Financials & Reports:**
   - Live KPI cards: Total Revenue, Units Sold, Active Listings, Pending Orders.
   - Period sales chart (last 7 days, 30 days, year-to-date).
   - One-click CSV export of sales ledger.

---

## Phase 4: Administrator Control Center (Port 4000)

### Target Delivery
- Administrative back-office management console.
- Port: `4000`.
- Integrates with: `http://localhost:8080/api/v1/admin/...`.

### Key Modules & Capabilities
1. **Executive Command Dashboard:**
   - High-level marketplace health metrics: Gross Merchandise Value (GMV), active customer count, verified artisan count, total order volume.
   - Live audit stream of recent platform activities.
2. **Artisan Moderation & Verification:**
   - KYC review queue with document preview.
   - One-click Approval / Rejection with mandatory audit reason logging.
3. **Product Catalog Governance:**
   - Catalog moderation queue to maintain authentic handmade quality standards.
   - Category management CRUD with SEO slug generators and display ordering.
4. **Platform Operations & Customer Support:**
   - Full user directory (Customer, Seller, Admin) with activate / suspend toggles.
   - Order inspector with capability to trigger simulated refunds for cancelled orders.
   - Financial reconciliation and CSV reporting with custom date range selection.

---

## Port Allocation Matrix

| Application | Role | Port | Dev Server Command |
|---|---|---:|---|
| **Craftora PHP API** | Backend Services & Database | **8080** | `php -S 127.0.0.1:8080 -t public router.php` |
| **Craftora Admin** | Back-office Control Center | **4000** | Reserved for Phase 4 |
| **Craftora Seller** | Artisan Merchant Portal | **4001** | Reserved for Phase 3 |
| **Craftora Store** | Customer Marketplace Storefront | **4002** | Reserved for Phase 2 |
| **MySQL Community** | Relational Database Engine | **3306** | Windows Service (`MySQL84`) |
| *Existing User Project* | *Unrelated Node.js Service* | *8000* | *Strictly untouched / protected* |

---

## Technical Standards across All Phases

1. **Anti-AI-Slop Visual Taste:** Every frontend phase must follow `docs/DESIGN_SYSTEM.md` — warm earthy terracotta and olive tones, refined serif and geometric sans typography, authentic artisan photography, zero generic purple gradients or placeholder illustrations.
2. **API-First Contracts:** Frontends interact exclusively through the versioned JSON API endpoints documented in `backend/docs/openapi.yaml`.
3. **Strict Security:** Session cookies must maintain `SameSite=Lax`, `HttpOnly`, and secure flags; CSRF tokens must accompany all state-altering requests.
4. **Traceability:** All features must link back to academic syllabus requirements documented in `docs/REQUIREMENTS_TRACEABILITY.md`.
