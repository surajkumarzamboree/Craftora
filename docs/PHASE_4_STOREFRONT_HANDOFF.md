# Craftora — Phase 4 Customer Storefront Handoff Document

## 1. Context & Architecture

Phase 1 (Backend API), Phase 2 (Admin Panel), and Phase 3 (Seller Studio) are complete and operational:
- **Backend API:** `http://localhost:8080/api/v1` (PHP 8.6, MySQL 8.4)
- **Admin Panel:** `http://localhost:4010` (Next.js 15)
- **Seller Studio:** `http://localhost:4001` (Next.js 15)
- **Customer Storefront (Target):** `http://localhost:4002` (Next.js 15)

---

## 2. Customer Storefront Requirements

The customer storefront is the buyer-facing experience where users discover handmade products, explore artisan workshops, add crafts to cart, place orders via simulated payment, and track deliveries.

### Key Storefront Pages & Workflows

1. **Homepage (`/`)**
   - Hero banner showcasing artisan craftsmanship.
   - Featured handmade categories (`GET /api/v1/categories`).
   - Featured products carousel (`GET /api/v1/products/featured`).
   - Curated artisan workshop spotlight (`GET /api/v1/shops/{slug}`).

2. **Product Catalog & Search (`/products`)**
   - Catalog browsing with category filter, price range slider, artisan filter, sort order (price low-high, newest, popularity).
   - Search query endpoint: `GET /api/v1/products?search=...&category_id=...&sort=...`.

3. **Product Detail Page (`/products/[slug]`)**
   - Photographic image gallery with zoom / thumbnail selection.
   - Craft details, materials used, dimensions, care instructions, artisan provenance.
   - Stock availability badge.
   - Add to Cart with quantity selector.
   - Related products (`GET /api/v1/products/{slug}/related`).

4. **Artisan Shop Profile (`/shops/[slug]`)**
   - Public view of artisan brand, logo emblem, workshop story, and all products listed by this seller (`GET /api/v1/shops/{slug}/products`).

5. **Shopping Cart (`/cart`)**
   - Real-time cart synchronization (`GET /api/v1/cart`, `POST /api/v1/cart`, `PATCH /api/v1/cart/{itemId}`, `DELETE /api/v1/cart/{itemId}`).
   - Multi-seller grouping and subtotal computation.

6. **Checkout & Payment Simulation (`/checkout`)**
   - Shipping address selection or entry (`GET /api/v1/addresses`, `POST /api/v1/addresses`).
   - Idempotent order placement (`POST /api/v1/checkout`).
   - Payment simulation (`POST /api/v1/checkout/simulate-payment`).

7. **Customer Account & Order Tracking (`/account`, `/account/orders`, `/account/orders/[id]`)**
   - Customer authentication (`/login`, `/register`).
   - Order history and line-item delivery tracking with progress bar.

---

## 3. Storefront Design System Alignment

The storefront must match the warm, tactile Craftora design language:
- Primary Color: `#344B3C` (Deep Forest Green)
- Accent Color: `#B87957` (Warm Terracotta)
- Background: `#FAF9F6` (Warm Artisan Ivory)
- Fonts: Serif headings for craft luxury, sans-serif body for clean readability.
