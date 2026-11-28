# CRAFTORA — PHASE 3 SELLER PANEL TECHNICAL HANDOFF

**Target Application:** Craftora Seller / Artisan Operations Panel  
**Allocated Frontend Port:** Port `4001` (`http://localhost:4001`)  
**Backend API Base URL:** `http://localhost:8080/api/v1`  
**Date:** November 25, 2026  
**Audience:** Phase 3 Frontend Engineering Team  

---

## 1. Executive Summary

This document provides architectural guidance, reusable design assets, API specifications, and workflow contracts for developing the **Phase 3 Seller Panel** for Craftora. 

The Seller Panel will empower independent artisans, ceramicists, weavers, and handcrafted product makers to register their workshop, complete KYC verification, list handmade merchandise with photos and craft specifications, track inventory, and independently fulfill order items assigned to their store.

---

## 2. Shared Design Tokens & Branding Assets

The Seller Panel shares the authentic, anti-AI-slop design identity established in Phase 2.

### 2.1 Color Palette
- **Primary Brand (Forest Green):** `#344B3C` (Hover: `#283C2F`, Soft background: `#EAF0EB`)
- **Accent (Terracotta):** `#B87957` (Ideal for craft highlight badges, primary call-to-actions, featured tags)
- **Backgrounds:** Warm Ivory `#F8F5EF` (Registration & login pages), Neutral Gray-Green `#F6F7F4` (Seller workspace)
- **Surfaces:** Pure White `#FFFFFF` with subtle `#DFE4DC` borders
- **Typography:** Inter, with `tabular-nums` for prices, inventory counts, and order tracking numbers

### 2.2 Reusable UI Component Patterns
The UI components built in `admin/src/components/ui/` can be directly shared or mirrored in the seller panel:
- `Button` & `IconButton` (with CVA variants & loading spinners)
- `StatusBadge` (with `PRODUCT_STATUS_CONFIG`, `PRODUCT_MODERATION_CONFIG`, and `ORDER_STATUS_CONFIG`)
- `MetricCard` (for Seller revenue, units sold, low-stock alerts)
- `SearchInput` (with debounced input & clear control)
- `Pagination` (standard page / limit / total pager)
- `ConfirmDialog` (for product unpublishing or item cancellation)

---

## 3. Authentication & CSRF Architecture on Port 4001

### 3.1 Credentialed CORS
The PHP backend is pre-configured with credentialed CORS for the seller panel:
- `Access-Control-Allow-Origin: http://localhost:4001`
- `Access-Control-Allow-Credentials: true`

### 3.2 Session & CSRF Handshake
1. **Registration:** `POST /api/v1/auth/register/seller`
   - Payload: `{ name, email, password, password_confirmation, store_name, store_description?, business_address?, pan_number?, gst_number?, bank_account_number?, bank_ifsc?, bank_name? }`
   - Seller account is created with `verification_status: 'PENDING'`.
2. **Login:** `POST /api/v1/auth/login`
   - Authenticates and returns `user.role === 'SELLER'`.
3. **Session Check:** `GET /api/v1/auth/me`
   - Returns seller profile metadata and current verification status.
4. **CSRF Interceptor:**
   - As implemented in `admin/src/lib/api/client.ts`, configure an Axios request interceptor that queries `GET /api/v1/auth/csrf` before mutations and appends `X-CSRF-Token`.

---

## 4. Seller API Contracts Inventory

All seller routes require role `SELLER` and session cookie.

### 4.1 Profile & KYC
- `GET /api/v1/seller/profile`: Retrieve store profile, verification status, and admin rejection notes if any.
- `PATCH /api/v1/seller/profile`: Update store name, bio, business address, and banking coordinates.

### 4.2 Product Inventory & Media
- `GET /api/v1/seller/products`: Paginated list of products owned by this seller.
- `POST /api/v1/seller/products`: Create a new handmade product (`status: 'DRAFT'`, `moderation_status: 'PENDING'`).
  - Payload: `{ category_id, name, price, stock_quantity, description?, material?, dimensions?, weight?, care_instructions? }`
- `GET /api/v1/seller/products/{id}`: Single product detail.
- `PATCH /api/v1/seller/products/{id}`: Update draft or unmoderated product details.
- `POST /api/v1/seller/products/{id}/images`: Multipart upload for product gallery (`image` field).
- `DELETE /api/v1/seller/products/{id}/images/{imageId}`: Remove gallery photo.
- `POST /api/v1/seller/products/{id}/submit`: Submit draft product for administrative moderation review.
- `DELETE /api/v1/seller/products/{id}`: Soft-delete product.

### 4.3 Independent Order Item Fulfillment
- `GET /api/v1/seller/orders`: List order line items assigned to this seller.
- `GET /api/v1/seller/orders/{id}`: Order item details and customer delivery address snapshot.
- `PATCH /api/v1/seller/orders/{id}/items/{itemId}/status`: Advance fulfillment status.
  - Allowed transitions: `PENDING` &rarr; `PROCESSING` &rarr; `SHIPPED` (with optional `tracking_number`) &rarr; `DELIVERED`.
  - Parent order status is automatically recalculated by the backend state machine.

### 4.4 Dashboard & Performance
- `GET /api/v1/seller/dashboard`: Overview of total sales GMV, pending fulfillment count, active products count, and low-stock alerts.

---

## 5. Moderation & Lifecycle State Machines

### 5.1 Seller Onboarding State Machine
```
[Registration] ---> PENDING ---> [Admin Approval] ---> APPROVED (Can list & sell)
                       |
                       +------> [Admin Rejection] ---> REJECTED (Can view feedback & resubmit)
```

### 5.2 Product Moderation State Machine
```
[Seller Creates] ---> DRAFT ---> [Seller Submits] ---> PENDING
                                                         |
[Marketplace Active] <--- APPROVED <--- [Admin Approves] -+
                               |
                               +---> [Admin Rejects] ---> REJECTED (Requires revision)
```

### 5.3 Order Item Fulfillment
Each seller only controls their own line items in multi-seller checkout orders.
- Seller cannot advance items owned by other artisans.
- Once an item is `DELIVERED`, it cannot be reverted to earlier states.

---

## 6. Key Lessons Learned from Phase 2

1. **CSRF Dual Casing:** The backend accepts both `X-CSRF-Token` headers and camelCase/snake_case tokens.
2. **Multipart Boundaries:** Never set manual `Content-Type: multipart/form-data` with fixed headers in Axios; allow Axios/browser to append the dynamic boundary automatically.
3. **Session Expiry Handling:** Always implement a response interceptor that catches `401 Unauthorized` and cleanly evicts client state to redirect to the login screen.
4. **Clean Port Isolation:** Ensure port 4001 is completely free before launching the seller dev server.

---

## 7. Sign-off

With Phase 1 (Backend) and Phase 2 (Admin Panel) completed and accepted, all shared infrastructure, database state machines, and API contracts are fully stabilized.

**STATUS:** **READY FOR PHASE 3 — SELLER PANEL DEVELOPMENT**
