# Craftora Admin Panel — API Integration Document

**Backend Base URL:** `http://localhost:8080/api/v1`  
**Authentication:** PHP Session Cookie (`craftora_session`) with `SameSite=Lax`  
**CSRF Header:** `X-CSRF-Token`  

---

## 1. Endpoint-to-Screen Integration Matrix

| Admin Screen | Endpoint Path | Method | Purpose & Payload |
|---|---|---|---|
| **Login** | `/auth/login` | `POST` | Authenticates administrator credentials |
| **Session** | `/auth/me` | `GET` | Restores current administrator session |
| **Logout** | `/auth/logout` | `POST` | Invalidates session and clears cookie |
| **CSRF** | `/auth/csrf` | `GET` | Retrieves active 64-hex CSRF token |
| **Dashboard** | `/admin/dashboard/overview` | `GET` | KPIs: Orders, Revenue, Sellers, Products |
| **Sales Chart** | `/admin/dashboard/sales?days=30` | `GET` | Time-series sales chart points |
| **Recent Orders**| `/admin/dashboard/recent-orders` | `GET` | Overview recent orders feed |
| **Top Products** | `/admin/dashboard/top-products` | `GET` | Top selling artisan products |
| **Categories Dist**| `/admin/dashboard/category-distribution`| `GET` | Product count by category |
| **Customers** | `/admin/users?role=CUSTOMER` | `GET` | Paginated customer listings |
| **Customer Status**| `/admin/users/{id}/status` | `PATCH` | Suspends or activates a customer |
| **Sellers** | `/admin/sellers` | `GET` | Filterable artisan listing |
| **Seller Detail** | `/admin/sellers/{id}` | `GET` | Full artisan profile and KYC |
| **Approve Seller** | `/admin/sellers/{id}/approve` | `PATCH` | Transitions seller to `APPROVED` |
| **Reject Seller** | `/admin/sellers/{id}/reject` | `PATCH` | Transitions seller to `REJECTED` with reason |
| **Seller Status** | `/admin/sellers/{id}/status` | `PATCH` | Suspends or activates seller account |
| **Seller Products**| `/admin/sellers/{id}/products`| `GET` | Lists products owned by seller |
| **Seller Orders** | `/admin/sellers/{id}/orders` | `GET` | Lists fulfillment items for seller |
| **Categories** | `/admin/categories` | `GET` | Lists all product categories |
| **Create Category**| `/admin/categories` | `POST` | Creates new category `{ name, slug, description }` |
| **Edit Category** | `/admin/categories/{id}` | `PATCH` | Updates category metadata |
| **Upload Image** | `/admin/categories/{id}/image`| `POST` | Multipart upload for category banner |
| **Delete Category**| `/admin/categories/{id}` | `DELETE` | Deletes unlinked category |
| **Products** | `/admin/products` | `GET` | Moderation queue and catalog items |
| **Product Detail**| `/admin/products/{id}` | `GET` | Full merchandise craft specifications |
| **Approve Product**| `/admin/products/{id}/approve`| `PATCH` | Moderates product to `APPROVED` |
| **Reject Product** | `/admin/products/{id}/reject` | `PATCH` | Moderates product to `REJECTED` with reason |
| **Toggle Featured**| `/admin/products/{id}/featured`| `PATCH` | Toggles featured storefront status |
| **Orders** | `/admin/orders` | `GET` | Lists platform customer orders |
| **Order Detail** | `/admin/orders/{id}` | `GET` | Multi-seller fulfillment items breakdown |
| **Update Item** | `/admin/orders/{id}/items/{itemId}/status` | `PATCH` | Advances seller item status (`SHIPPED`, etc.) |
| **Cancel Order** | `/admin/orders/{id}/cancel` | `POST` | Administrative cancellation with stock restore |
| **Order History** | `/admin/orders/{id}/history` | `GET` | Timeline of status transitions |
| **Payments** | `/admin/payments` | `GET` | Transaction list with gateway status |
| **Confirm COD** | `/admin/payments/{id}/confirm-cod` | `PATCH` | Confirms receipt of cash-on-delivery payment |
| **Reports** | `/admin/reports/{type}` | `GET` | Report queries (`sales`, `orders`, `sellers`, etc.) |
| **Export CSV** | `/admin/reports/{type}?format=csv` | `GET` | Authenticated CSV streaming file download |
| **Audit Logs** | `/admin/audit-logs` | `GET` | Immutable platform activity audit trail |
| **Profile** | `/auth/profile` | `PATCH` | Updates admin name and contact info |
| **Password** | `/auth/change-password` | `PATCH` | Changes administrator password |

---

## 2. Error Normalization Standard

Backend errors return `{ success: false, message: string, errors?: Record<string, string[]> }`.
The Axios client normalizes this into `NormalizedError` ensuring:
- All form validation messages are extracted cleanly.
- Friendly toast announcements are displayed via Sonner.
- Safe retry handling is provided on transient CSRF invalidation.
