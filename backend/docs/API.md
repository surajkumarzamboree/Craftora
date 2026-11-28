# Craftora API Reference Manual

**Base URL:** `http://localhost:8080/api/v1`  
**Authentication:** Cookie Session (`craftora_session`) with `X-CSRF-Token` header on state mutations.

---

## 1. System Endpoints

### 1.1 Health Check
- **Endpoint:** `GET /health`
- **Auth:** Public
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Craftora API service is running",
  "data": {
    "status": "healthy",
    "timestamp": "2026-11-25T14:30:00+05:30",
    "service": "Craftora REST API",
    "version": "1.0.0",
    "environment": "local"
  }
}
```

### 1.2 Readiness Probe
- **Endpoint:** `GET /ready`
- **Auth:** Public
- **Response (200 OK / 503 Service Unavailable):**
```json
{
  "success": true,
  "message": "Craftora system is ready",
  "data": {
    "database": "connected",
    "storage": "writable",
    "timestamp": "2026-11-25T14:30:00+05:30"
  }
}
```

---

## 2. Authentication Endpoints

### 2.1 Get CSRF Token
- **Endpoint:** `GET /auth/csrf`
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "CSRF token retrieved successfully",
  "data": {
    "csrfToken": "4f9d2c8e1a7b..."
  }
}
```

### 2.2 Customer Registration
- **Endpoint:** `POST /auth/register/customer`
- **Headers:** `X-CSRF-Token: <token>`
- **Request Body:**
```json
{
  "name": "Rohan Gupta",
  "email": "rohan.gupta@craftora.com",
  "phone": "+919876520001",
  "password": "Customer@Craftora2026!",
  "confirmPassword": "Customer@Craftora2026!"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Customer account created successfully",
  "data": {
    "user": {
      "id": 6,
      "name": "Rohan Gupta",
      "email": "rohan.gupta@craftora.com",
      "phone": "+919876520001",
      "role": "CUSTOMER",
      "status": "ACTIVE"
    },
    "role": "CUSTOMER"
  }
}
```

### 2.3 User Login
- **Endpoint:** `POST /auth/login`
- **Headers:** `X-CSRF-Token: <token>`
- **Request Body:**
```json
{
  "email": "admin@craftora.com",
  "password": "Admin@Craftora2026!"
}
```
- **Response (200 OK):** Sets `craftora_session` cookie.

---

## 3. Public Marketplace Endpoints

### 3.1 Browse Products
- **Endpoint:** `GET /products`
- **Query Parameters:** `page`, `limit`, `search`, `category`, `seller`, `minPrice`, `maxPrice`, `inStock`, `sortBy` (`newest`, `price_asc`, `price_desc`, `name_asc`, `featured`)
- **Response (200 OK):** Paginated products with primary image.

### 3.2 Product Details
- **Endpoint:** `GET /products/{slug}`
- **Response (200 OK):** Full product details with image gallery, seller info, and materials.

---

## 4. Customer Cart & Checkout Endpoints

### 4.1 Add to Cart
- **Endpoint:** `POST /cart/items`
- **Headers:** `X-CSRF-Token: <token>`
- **Request Body:**
```json
{
  "productId": 1,
  "quantity": 2
}
```

### 4.2 Checkout Preview
- **Endpoint:** `POST /checkout/preview`
- **Request Body:**
```json
{
  "addressId": 1
}
```

### 4.3 Place Order
- **Endpoint:** `POST /checkout/place-order`
- **Headers:** `X-CSRF-Token: <token>`
- **Request Body:**
```json
{
  "addressId": 1,
  "paymentMethod": "DEMO_ONLINE",
  "customerNotes": "Please handle with care",
  "idempotencyKey": "chk_unique_hex_01"
}
```

---

## 5. Seller Portal Endpoints

- `GET /seller/dashboard/overview` — Artisan scoped statistics.
- `GET /seller/products` — Product management.
- `POST /seller/products` — Create draft product.
- `POST /seller/products/{id}/submit-review` — Submit for admin moderation.
- `PATCH /seller/orders/{id}/items/{itemId}/status` — Update fulfillment state.
- `GET /seller/reports/sales?format=csv` — Export seller sales.

---

## 6. Administrator Endpoints

- `GET /admin/dashboard/overview` — Platform wide metrics.
- `PATCH /admin/sellers/{id}/approve` — Approve seller profile.
- `PATCH /admin/products/{id}/approve` — Approve product.
- `PATCH /admin/payments/{id}/confirm-cod` — Confirm COD collection.
- `GET /admin/reports/sales?format=csv` — Export platform sales.
