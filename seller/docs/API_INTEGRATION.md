# Craftora Seller Studio — API Integration Guide

## 1. Integration Baseline

The Seller Studio connects to the Craftora RESTful PHP backend running at:
`http://localhost:8080/api/v1`

All mutating endpoints require an active `X-CSRF-Token` header and valid authenticated session cookie.

---

## 2. API Endpoint Matrix

### Authentication & Profile
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/auth/csrf` | Fetches active CSRF token | Public |
| `POST` | `/auth/register/seller` | Registers a new artisan partner account | Public |
| `POST` | `/auth/login` | Authenticates seller credentials | Public |
| `GET` | `/auth/me` | Restores authenticated session profile | Authenticated |
| `POST` | `/auth/logout` | Terminates active session | Authenticated |
| `PATCH` | `/auth/profile` | Updates seller contact details | Authenticated |
| `PATCH` | `/auth/change-password` | Updates security password | Authenticated |

### Seller Profile & Verification
| Method | Endpoint | Description | Verification Required |
|---|---|---|---|
| `GET` | `/seller/profile` | Fetches workshop bio, address, and status | Accessible by Pending |
| `PATCH` | `/seller/profile` | Updates shop bio, address coordinates | Accessible by Pending |
| `POST` | `/seller/profile/logo` | Uploads workshop brand emblem image | Accessible by Pending |

### Product Catalog & Media
| Method | Endpoint | Description | Verification Required |
|---|---|---|---|
| `GET` | `/seller/products` | Lists products with pagination and filters | APPROVED only |
| `POST` | `/seller/products` | Creates a new draft craft product | APPROVED only |
| `GET` | `/seller/products/{id}` | Retrieves full product details | APPROVED only |
| `PATCH` | `/seller/products/{id}` | Updates product attributes and pricing | APPROVED only |
| `DELETE` | `/seller/products/{id}` | Soft-deletes craft product | APPROVED only |
| `PATCH` | `/seller/products/{id}/stock`| Fast stock adjustment | APPROVED only |
| `PATCH` | `/seller/products/{id}/status`| Toggles ACTIVE / INACTIVE visibility | APPROVED only |
| `POST` | `/seller/products/{id}/submit-review` | Submits draft for curation approval | APPROVED only |
| `POST` | `/seller/products/{id}/images` | Uploads product photo | APPROVED only |
| `DELETE` | `/seller/products/{id}/images/{imgId}` | Removes product photo | APPROVED only |
| `PATCH` | `/seller/products/{id}/images/{imgId}/primary` | Sets primary catalog thumbnail | APPROVED only |

### Order Fulfillment & History
| Method | Endpoint | Description | Verification Required |
|---|---|---|---|
| `GET` | `/seller/orders` | Lists purchase orders containing seller items | APPROVED only |
| `GET` | `/seller/orders/{id}` | Fetches line items and destination address | APPROVED only |
| `PATCH` | `/seller/orders/{id}/items/{itemId}/status` | Updates line-item fulfillment | APPROVED only |
| `GET` | `/seller/orders/{id}/history`| Retrieves fulfillment audit log | APPROVED only |

### Dashboard & Analytics
| Method | Endpoint | Description | Verification Required |
|---|---|---|---|
| `GET` | `/seller/dashboard/overview` | KPI telemetry (Gross, Sold, Active, Low Stock) | APPROVED only |
| `GET` | `/seller/dashboard/sales` | 30-day daily sales trend points | APPROVED only |
| `GET` | `/seller/dashboard/recent-orders` | Recent order items preview | APPROVED only |

### Financial & Export Reports
| Method | Endpoint | Description | Verification Required |
|---|---|---|---|
| `GET` | `/seller/reports/sales` | Daily sales transaction breakdown | APPROVED only |
| `GET` | `/seller/reports/sales?format=csv` | CSV export of sales statements | APPROVED only |
| `GET` | `/seller/reports/products` | Product performance metrics | APPROVED only |
| `GET` | `/seller/reports/products?format=csv` | CSV export of product performances | APPROVED only |
| `GET` | `/seller/reports/orders` | Historical order manifests | APPROVED only |
| `GET` | `/seller/reports/orders?format=csv` | CSV export of order manifests | APPROVED only |
