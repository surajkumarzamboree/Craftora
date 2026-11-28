# CRAFTORA — PHASE 2 ADMIN PANEL TECHNICAL HANDOFF

**Version:** 1.0.0  
**Date:** November 25, 2026  
**Audience:** Phase 2 Admin Panel Frontend Engineering Team  
**Backend Base URL:** `http://localhost:8080/api/v1`  
**Frontend Origin:** `http://localhost:4000` (Dedicated Admin Panel Port)

---

## 1. Executive Overview & Integration Architecture

The Craftora Phase 1 backend is a stateless, production-quality PHP 8.6 application serving a RESTful JSON API backed by MySQL 8.4 LTS.

The Phase 2 Admin Panel is a dedicated single-page application (SPA) running on `http://localhost:4000`. It interfaces directly with the backend via session-cookie-authenticated HTTP requests protected by CSRF tokens and credentialed Cross-Origin Resource Sharing (CORS).

```
+-------------------------------------------------------------+
|                 Craftora Admin Panel SPA                    |
|             (React / Vite on http://localhost:4000)         |
+-------------------------------------------------------------+
         |                                           ^
         | 1. Credentials (Cookie)                   | 2. JSON Response
         |    X-CSRF-Token (Mutations)               |    Set-Cookie (Session)
         v                                           |
+-------------------------------------------------------------+
|               Craftora Backend API (Port 8080)              |
|                     http://localhost:8080/api/v1            |
+-------------------------------------------------------------+
         |                                           ^
         | PDO Prepared Statements                   | Query Results
         v                                           |
+-------------------------------------------------------------+
|                 MySQL 8.4 LTS Database                      |
|                  127.0.0.1:3306 (craftora)                  |
+-------------------------------------------------------------+
```

---

## 2. Authentication, Session & CSRF Specification

### 2.1 Credentialed CORS
The backend is configured with strict credentialed CORS for the admin panel:
- `Access-Control-Allow-Origin: http://localhost:4000`
- `Access-Control-Allow-Credentials: true`
- `Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-CSRF-Token, X-Idempotency-Key`

### 2.2 Session Cookie Lifecycle
1. Authentication creates a server-side session stored in MySQL/session file handler.
2. The browser receives an `HttpOnly`, `SameSite=Lax` cookie named `craftora_session`.
3. All subsequent requests must specify `credentials: 'include'` (in `fetch`) or `withCredentials: true` (in `axios`).
4. Session timeout is 120 minutes of inactivity.

### 2.3 CSRF Protection Workflow
Every state-mutating request (`POST`, `PUT`, `PATCH`, `DELETE`) requires a valid CSRF token.
Safe requests (`GET`, `HEAD`, `OPTIONS`) do not require CSRF validation.

**Step-by-step handshake:**
1. **Fetch CSRF Token:** On application boot, make a `GET /api/v1/csrf-token` request:
   ```json
   {
     "success": true,
     "data": {
       "csrf_token": "a1b2c3d4e5f6...64-char-hex..."
     }
   }
   ```
2. **Store Token in Memory:** Store `csrf_token` in memory (e.g., in an Axios instance or React auth state).
3. **Attach Header on Mutations:** For every `POST`, `PUT`, `PATCH`, `DELETE` request, include:
   ```http
   X-CSRF-Token: <stored_csrf_token>
   ```
4. **Token Refresh:** If an API call fails with `403` and message `"Invalid or missing CSRF token"`, request a new token via `GET /api/v1/csrf-token` and retry once.

### 2.4 Authentication Endpoints

#### `POST /api/v1/auth/login`
Authenticates an administrator.
- **Request Body:**
  ```json
  {
    "email": "admin@craftora.test",
    "password": "<AdminPassword>"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "user": {
        "id": 1,
        "name": "System Administrator",
        "email": "admin@craftora.test",
        "role": "ADMIN",
        "status": "ACTIVE",
        "email_verified_at": "2026-11-25 14:00:00"
      }
    }
  }
  ```

#### `GET /api/v1/auth/me`
Retrieves currently logged-in administrator session.
- **Headers:** `credentials: 'include'`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": 1,
        "name": "System Administrator",
        "email": "admin@craftora.test",
        "role": "ADMIN",
        "status": "ACTIVE"
      }
    }
  }
  ```

#### `POST /api/v1/auth/logout`
Destroys session and clears cookie.
- **Headers:** `X-CSRF-Token: ...`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

---

## 3. Administrator Endpoints Reference Inventory

All administrator endpoints require role `ADMIN` and valid session cookie.

### 3.1 Dashboard & Analytics

#### `GET /api/v1/admin/dashboard`
Returns live platform KPIs.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "total_orders": 142,
      "total_revenue": "184500.00",
      "active_sellers": 18,
      "active_customers": 320,
      "pending_seller_verifications": 3,
      "pending_product_moderations": 7,
      "low_stock_products": 4
    }
  }
  ```

#### `GET /api/v1/admin/dashboard/sales-analytics?period=monthly`
Returns sales time-series data for charting.
- **Query Params:** `period` (`daily`, `weekly`, `monthly`, default `monthly`).
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "period": "monthly",
      "analytics": [
        { "period": "2026-09", "order_count": 28, "revenue": "34200.00" },
        { "period": "2026-10", "order_count": 54, "revenue": "71100.00" },
        { "period": "2026-11", "order_count": 60, "revenue": "79200.00" }
      ]
    }
  }
  ```

#### `GET /api/v1/admin/dashboard/recent-orders?limit=10`
Returns most recent platform orders.
- **Query Params:** `limit` (int, default 10).
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "orders": [
        {
          "id": 104,
          "order_number": "ORD-20261125-9821",
          "customer_id": 5,
          "customer_name": "Aarav Sharma",
          "total_amount": "2850.00",
          "status": "PROCESSING",
          "payment_status": "PAID",
          "created_at": "2026-11-25 14:32:00"
        }
      ]
    }
  }
  ```

#### `GET /api/v1/admin/dashboard/top-products?limit=5`
Returns top selling products by units sold.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "products": [
        {
          "product_id": 12,
          "product_name": "Handmade Brass Diya Set",
          "seller_name": "Kashmir Arts",
          "units_sold": 48,
          "revenue": "28800.00"
        }
      ]
    }
  }
  ```

#### `GET /api/v1/admin/dashboard/category-distribution`
Returns category product counts and GMV distribution.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "distribution": [
        { "category_id": 1, "name": "Pottery & Ceramics", "product_count": 34, "order_count": 82 },
        { "category_id": 2, "name": "Textiles & Handloom", "product_count": 28, "order_count": 64 }
      ]
    }
  }
  ```

---

### 3.2 Category Management

#### `GET /api/v1/admin/categories`
Lists all categories including inactive ones.
- **Query Params:** `page` (default 1), `limit` (default 20), `status` (`ALL`, `ACTIVE`, `INACTIVE`), `search` (string).
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "categories": [
        {
          "id": 1,
          "name": "Woodcraft & Carvings",
          "slug": "woodcraft-carvings",
          "description": "Artisan handmade wooden decorative and functional items",
          "image_url": "/media/categories/woodcraft.jpg",
          "status": "ACTIVE",
          "sort_order": 1,
          "products_count": 14,
          "created_at": "2026-11-25 10:00:00"
        }
      ],
      "meta": { "total": 1, "page": 1, "limit": 20, "last_page": 1 }
    }
  }
  ```

#### `POST /api/v1/admin/categories`
Creates a new product category.
- **Headers:** `X-CSRF-Token: ...`
- **Request Body (JSON):**
  ```json
  {
    "name": "Leather Crafts",
    "description": "Vegetable tanned handcrafted leather goods",
    "sort_order": 5,
    "status": "ACTIVE"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Category created successfully",
    "data": {
      "category": {
        "id": 8,
        "name": "Leather Crafts",
        "slug": "leather-crafts",
        "description": "Vegetable tanned handcrafted leather goods",
        "image_url": null,
        "status": "ACTIVE",
        "sort_order": 5
      }
    }
  }
  ```

#### `POST /api/v1/admin/categories/{id}/image`
Uploads a category thumbnail image.
- **Content-Type:** `multipart/form-data`
- **Form Field:** `image` (JPEG, PNG, WebP; max 5MB).
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Category image uploaded successfully",
    "data": {
      "image_url": "/media/categories/cat_8_1732529800.webp"
    }
  }
  ```

#### `PUT /api/v1/admin/categories/{id}`
Updates category metadata or status.
- **Request Body:**
  ```json
  {
    "name": "Artisan Leather Crafts",
    "description": "Updated description",
    "status": "ACTIVE",
    "sort_order": 3
  }
  ```

#### `DELETE /api/v1/admin/categories/{id}`
Soft-deletes or disables a category. Rejects deletion if products are assigned.

---

### 3.3 Seller Moderation & Verification

#### `GET /api/v1/admin/sellers`
Lists seller profiles with filtering.
- **Query Params:** `status` (`ALL`, `PENDING`, `APPROVED`, `REJECTED`, `SUSPENDED`), `search` (store name / owner name), `page`, `limit`.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "sellers": [
        {
          "id": 3,
          "user_id": 14,
          "store_name": "Jaipur Blue Pottery",
          "owner_name": "Priya Sharma",
          "email": "priya@jaipurbp.test",
          "phone": "9876543210",
          "verification_status": "PENDING",
          "products_count": 0,
          "total_sales": "0.00",
          "created_at": "2026-11-25 11:20:00"
        }
      ],
      "meta": { "total": 1, "page": 1, "limit": 20 }
    }
  }
  ```

#### `POST /api/v1/admin/sellers/{id}/verify`
Approves or rejects a seller application.
- **Path Parameter:** `id` is the `seller_profiles.id`.
- **Request Body:**
  ```json
  {
    "status": "APPROVED",
    "notes": "Verified artisan credentials and GST certificate."
  }
  ```
  *(Alternative status: `"REJECTED"` with reason in `notes`)*
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Seller profile APPROVED successfully",
    "data": {
      "seller": {
        "id": 3,
        "verification_status": "APPROVED"
      }
    }
  }
  ```

#### `POST /api/v1/admin/sellers/{id}/status`
Suspends or reactivates a seller account.
- **Request Body:** `{ "status": "SUSPENDED", "reason": "Policy violation" }`

---

### 3.4 Product Catalog & Moderation

#### `GET /api/v1/admin/products`
Lists products across all sellers for moderation and catalog inspection.
- **Query Params:** `moderation_status` (`PENDING`, `APPROVED`, `REJECTED`), `status` (`DRAFT`, `ACTIVE`, `INACTIVE`), `category_id`, `seller_id`, `search`, `page`, `limit`.

#### `POST /api/v1/admin/products/{id}/moderate`
Moderates a seller-submitted product.
- **Request Body:**
  ```json
  {
    "status": "APPROVED",
    "notes": "Product description and images comply with handmade standards."
  }
  ```
  *(Alternative status: `"REJECTED"` with required explanation in `notes`)*
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Product APPROVED successfully"
  }
  ```

#### `POST /api/v1/admin/products/{id}/featured`
Toggles featured status of a product on the platform homepage.
- **Request Body:** `{ "is_featured": true }`

---

### 3.5 Customer Management

#### `GET /api/v1/admin/customers`
Lists registered customer accounts with order metrics.
- **Query Params:** `search`, `status` (`ACTIVE`, `SUSPENDED`), `page`, `limit`.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "customers": [
        {
          "id": 5,
          "name": "Rohan Patel",
          "email": "rohan@example.com",
          "phone": "9811223344",
          "status": "ACTIVE",
          "orders_count": 4,
          "total_spent": "5420.00",
          "created_at": "2026-11-20 09:15:00"
        }
      ],
      "meta": { "total": 1, "page": 1, "limit": 20 }
    }
  }
  ```

#### `POST /api/v1/admin/customers/{id}/status`
Suspends or activates a customer.
- **Request Body:** `{ "status": "SUSPENDED" }`

---

### 3.6 Platform Order & Payment Management

#### `GET /api/v1/admin/orders`
Lists all platform orders with customer and multi-seller fulfillment breakdown.
- **Query Params:** `status` (`PENDING`, `PROCESSING`, `PARTIALLY_SHIPPED`, `SHIPPED`, `PARTIALLY_DELIVERED`, `DELIVERED`, `PARTIALLY_CANCELLED`, `CANCELLED`), `payment_status` (`PENDING`, `PAID`, `FAILED`, `REFUNDED`), `search`, `from_date`, `to_date`, `page`, `limit`.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "orders": [
        {
          "id": 101,
          "order_number": "ORD-20261125-1001",
          "customer": { "id": 5, "name": "Rohan Patel", "email": "rohan@example.com" },
          "total_amount": "3450.00",
          "shipping_fee": "0.00",
          "status": "PROCESSING",
          "payment_status": "PAID",
          "payment_method": "SIMULATED_GATEWAY",
          "items_count": 2,
          "created_at": "2026-11-25 12:00:00"
        }
      ]
    }
  }
  ```

#### `GET /api/v1/admin/orders/{id}`
Returns complete order detail including customer address, payment records, order item fulfillments by seller, and status history trail.

#### `PATCH /api/v1/admin/orders/{id}/status`
Administrative override of parent order status.
- **Request Body:** `{ "status": "CANCELLED", "notes": "Administrative cancellation upon customer request." }`

#### `GET /api/v1/admin/payments`
Lists payment transaction logs and refund adjustment records.
- **Query Params:** `status` (`PAID`, `FAILED`, `REFUNDED`), `method`, `page`, `limit`.

---

### 3.7 Platform Reports & CSV Exports

All report endpoints support `format=csv` query parameter for streaming file download.

#### `GET /api/v1/admin/reports/sales?from_date=2026-11-01&to_date=2026-11-25&format=json`
Returns sales breakdown aggregated by date.
- **Query Params:** `from_date` (YYYY-MM-DD), `to_date` (YYYY-MM-DD), `format` (`json` or `csv`).
- **CSV Response:** Content-Type `text/csv; charset=UTF-8`, Header `Content-Disposition: attachment; filename="sales_report.csv"`.

#### `GET /api/v1/admin/reports/seller-performance?format=json`
Returns performance rankings of active sellers (GMV, fulfillment speed, cancellation rate).

#### `GET /api/v1/admin/reports/order-status?format=json`
Returns distribution of orders by fulfillment and payment status. Supports `format=csv`.

#### `GET /api/v1/admin/reports/inventory?format=json`
Returns low-stock and inventory movement summaries across all sellers. Supports `format=csv`.

---

### 3.8 Audit Logs

#### `GET /api/v1/admin/audit-logs`
Provides an immutable audit trail of administrative and security events.
- **Query Params:** `action`, `user_id`, `page`, `limit`.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "logs": [
        {
          "id": 89,
          "user_id": 1,
          "user_email": "admin@craftora.test",
          "action": "SELLER_VERIFICATION_APPROVED",
          "ip_address": "127.0.0.1",
          "details": { "seller_id": 3, "store_name": "Jaipur Blue Pottery" },
          "created_at": "2026-11-25 14:10:00"
        }
      ]
    }
  }
  ```

---

## 4. Status Enums & State Transition Rules

### 4.1 Order Status Enums
- `PENDING`
- `PROCESSING`
- `PARTIALLY_SHIPPED`
- `SHIPPED`
- `PARTIALLY_DELIVERED`
- `DELIVERED`
- `PARTIALLY_CANCELLED`
- `CANCELLED`

### 4.2 Order Item Fulfillment Status Enums
- `PENDING`
- `PROCESSING`
- `SHIPPED`
- `DELIVERED`
- `CANCELLED`

**Parent Status Derivation Matrix:**
- If ALL items are `DELIVERED` -> Parent is `DELIVERED`.
- If ALL items are `CANCELLED` -> Parent is `CANCELLED`.
- If ALL items are `SHIPPED` -> Parent is `SHIPPED`.
- If SOME items are `SHIPPED` and others `PENDING` or `PROCESSING` -> Parent is `PARTIALLY_SHIPPED`.
- If SOME items are `DELIVERED` and others not -> Parent is `PARTIALLY_DELIVERED`.
- If SOME items are `CANCELLED` and remaining active -> Parent is `PARTIALLY_CANCELLED`.

### 4.3 Seller Verification Status
- `PENDING` -> Initial state upon seller onboarding.
- `APPROVED` -> Admin has verified artisan credentials; seller can publish products.
- `REJECTED` -> Application denied; seller receives notification notes.
- `SUSPENDED` -> Seller temporarily or permanently blocked from store operations.

### 4.4 Product Moderation Status
- `PENDING` -> Product submitted by seller awaiting admin review.
- `APPROVED` -> Approved by admin; can be `ACTIVE` and discoverable on storefront.
- `REJECTED` -> Rejected; seller must revise details according to feedback notes.

---

## 5. Error Handling & Standard Response Contract

The backend adheres strictly to consistent JSON envelope structures.

### 5.1 Success Envelope
```json
{
  "success": true,
  "message": "Optional human-readable confirmation message",
  "data": { ... }
}
```

### 5.2 Error Envelope
```json
{
  "success": false,
  "message": "High-level error explanation",
  "errors": {
    "field_name": ["Specific validation error message"]
  }
}
```

### 5.3 HTTP Status Codes Standard
| Code | Meaning | Action in Admin UI |
|---|---|---|
| `200` | OK | Display data / update state |
| `201` | Created | Display success notification |
| `204` | No Content | Silent success |
| `400` | Bad Request | Display error toast |
| `401` | Unauthenticated | Redirect to `/login` |
| `403` | Forbidden / CSRF Mismatch | If CSRF, refresh token & retry; else show permission denied |
| `404` | Not Found | Show 404 entity view |
| `422` | Validation Error | Bind `errors` to form field helpers |
| `429` | Rate Limited | Show "Too many requests. Please wait." banner |
| `500` | Internal Server Error | Show generic system alert toast |

---

## 6. Recommended React/Vite Admin Architecture

```
craftora-admin/
|-- src/
|   |-- api/
|   |   |-- client.ts             # Axios instance with withCredentials: true, baseURL, CSRF interceptor
|   |   |-- auth.api.ts           # login, logout, me, getCsrfToken
|   |   |-- dashboard.api.ts      # metrics, analytics, recent orders
|   |   |-- categories.api.ts     # CRUD + image upload
|   |   |-- sellers.api.ts        # list, verify, suspend
|   |   |-- products.api.ts       # list, moderate, featured
|   |   |-- orders.api.ts         # list, detail, status update
|   |   |-- reports.api.ts        # report queries + CSV download helpers
|   |   `-- audit.api.ts          # audit log browser
|   |-- components/
|   |   |-- layout/               # AdminLayout, Sidebar, TopHeader, Breadcrumbs
|   |   |-- ui/                   # Button, Modal, Table, Badge, Form inputs, Pagination
|   |   `-- shared/               # StatusBadge, MetricCard, DateRangePicker, ConfirmModal
|   |-- contexts/
|   |   |-- AuthContext.tsx       # Session state, user object, login/logout actions
|   |   `-- ToastContext.tsx      # Global alerts & notification toasts
|   |-- pages/
|   |   |-- DashboardPage.tsx
|   |   |-- SellersPage.tsx
|   |   |-- SellerDetailPage.tsx
|   |   |-- ProductsModerationPage.tsx
|   |   |-- CategoriesPage.tsx
|   |   |-- OrdersPage.tsx
|   |   |-- OrderDetailPage.tsx
|   |   |-- CustomersPage.tsx
|   |   |-- ReportsPage.tsx
|   |   `-- AuditLogsPage.tsx
|   |-- router.tsx                # Protected routes checking user.role === 'ADMIN'
|   `-- App.tsx
`-- vite.config.ts                # Server port: 4000
```

### 6.1 Sample Axios Client Configuration
```typescript
import axios from 'axios';

let csrfToken: string | null = null;

export const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  withCredentials: true, // MANDATORY: Sends craftora_session cookie
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach CSRF token on mutation methods
apiClient.interceptors.request.use(async (config) => {
  const method = config.method?.toUpperCase();
  if (method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    if (!csrfToken) {
      const res = await axios.get('http://localhost:8080/api/v1/csrf-token', { withCredentials: true });
      csrfToken = res.data.data.csrf_token;
    }
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

// Response interceptor to handle session expiry (401)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```
