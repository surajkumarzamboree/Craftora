# Craftora System Architecture Documentation

**Academic Project:** Web-Based Handmade Products Selling Platform Using PHP and MySQL (BCA BCSP-064)  
**System Architecture:** Three-Tier Architecture with Layered Backend Design

---

## 1. High-Level Three-Tier Architecture

```mermaid
graph TD
    subgraph Tier1["Tier 1: Presentation Layer (Browsers & Future Portals)"]
        AdminUI["Admin Panel (Port 4000)"]
        SellerUI["Seller Merchant Portal (Port 4001)"]
        CustomerUI["Customer Storefront (Port 4002)"]
    end

    subgraph Tier2["Tier 2: Application Logic Layer (PHP 8.6+ REST API)"]
        Router["High-Performance REST Router"]
        Middleware["Security & Auth Middleware Pipeline"]
        Controllers["Controllers (Admin, Seller, Customer, Public)"]
        Services["Domain Business Services"]
        Repositories["Data Access Repositories"]
    end

    subgraph Tier3["Tier 3: Database & Storage Layer"]
        MySQL[("MySQL 8.4 LTS InnoDB")]
        Storage["Controlled File Storage (backend/storage/uploads)"]
    end

    AdminUI -->|REST JSON + Cookies| Router
    SellerUI -->|REST JSON + Cookies| Router
    CustomerUI -->|REST JSON + Cookies| Router

    Router --> Middleware --> Controllers --> Services --> Repositories
    Repositories -->|PDO Prepared Statements| MySQL
    Services -->|UploadService| Storage
```

---

## 2. Layered Request Lifecycle

```text
HTTP Request (GET / POST / PATCH / DELETE)
    ↓
Public Entry Point (backend/public/index.php)
    ↓
Bootstrap & Container Initialization (backend/bootstrap/app.php)
    ↓
Global Middleware (CorsMiddleware: Preflight OPTIONS & Security Headers)
    ↓
Router Dispatcher (Static routes evaluated before parameter routes)
    ↓
Route Middleware Pipeline (AuthMiddleware, RoleMiddleware, CsrfMiddleware, RateLimitMiddleware)
    ↓
Controller Invocation (Receives Request, parameters)
    ↓
Request Validation (Input schema, data types, business boundaries)
    ↓
Domain Service Layer (Transactional business rules, state machines)
    ↓
Repository Layer (Data queries, SELECT FOR UPDATE, SQL transactions)
    ↓
PDO Prepared Statements with utf8mb4 collation
    ↓
MySQL Database (InnoDB ACID transactions)
    ↓
JSON Response Formatter (Standardized success, error, pagination)
```

---

## 3. Security Architecture

1. **PDO Prepared Statements:** Complete protection against SQL injection across 100% of queries.
2. **Session-Based Authentication:** Standard PHP sessions using `craftora_session` cookie name with `HttpOnly`, `SameSite=Lax`, strict mode, and session regeneration on privilege escalation.
3. **Cross-Site Request Forgery (CSRF):** Synchronizer Token Pattern. State-changing requests (`POST`, `PATCH`, `PUT`, `DELETE`) require `X-CSRF-Token` header.
4. **Explicit CORS Allowlisting:** Origin allowlisted for `http://localhost:4000`, `http://localhost:4001`, and `http://localhost:4002` with credentials support.
5. **Rate Limiting:** Database-backed rate limiting to defend authentication endpoints against brute-force attacks.
6. **File Upload Security:** MIME inspection via `finfo`, dimension verification via `getimagesize()`, image re-encoding via GD library to purge malicious steganographic payloads, directory traversal prevention.
7. **CSV Injection Defense:** Spreadsheet formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`) are automatically escaped in all exported reports.

---

## 4. Multi-Seller Fulfillment & Order State Machine

Craftora supports purchasing products from multiple distinct artisan sellers in a single checkout.
- A single master order (`orders`) is placed with a unified order number and delivery address snapshot.
- For each seller, dedicated `order_details` records are generated.
- Sellers manage fulfillment independently (`PENDING` -> `CONFIRMED` -> `PROCESSING` -> `SHIPPED` -> `DELIVERED`).
- The parent order status is derived dynamically using aggregation rules:
  - If all items are `CANCELLED` -> master is `CANCELLED`.
  - If all items are `DELIVERED` -> master is `DELIVERED`.
  - If some items are `DELIVERED` and others active -> master is `PARTIALLY_DELIVERED`.
  - If some items are `SHIPPED` -> master is `PARTIALLY_SHIPPED`.
  - If some items are `CANCELLED` but others fulfilled -> master is `PARTIALLY_CANCELLED`.
