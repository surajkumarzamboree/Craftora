# Craftora Authentication & Authorization Guide

**Academic Project:** Web-Based Handmade Products Selling Platform Using PHP and MySQL (BCA BCSP-064)

---

## 1. Authentication Architecture

Craftora implements secure PHP session-based authentication rather than stateful or complex token refreshes. This is the optimal architecture for web portals and simplifies academic evaluation while adhering to OWASP guidelines.

### Session Cookie Configuration
- **Cookie Name:** `craftora_session` (configured uniquely to avoid collisions with unrelated local applications).
- **Session Lifetime:** 7200 seconds (2 hours) of inactive idle timeout.
- **HttpOnly:** `true` (prohibits JavaScript access, defending against XSS cookie theft).
- **Secure:** `false` in local development (`http://localhost:*`), `true` in production (`https://*`).
- **SameSite:** `Lax` (enables cross-port localhost cookie transmission for credentialed requests).

---

## 2. CSRF Protection Flow

For all state-changing HTTP methods (`POST`, `PATCH`, `PUT`, `DELETE`), Craftora mandates a valid CSRF token.

### CSRF Handshake:
1. Client makes `GET /api/v1/auth/csrf` with credentials included:
   ```javascript
   const res = await fetch("http://localhost:8080/api/v1/auth/csrf", {
     credentials: "include"
   });
   const { data } = await res.json();
   const csrfToken = data.csrfToken;
   ```
2. Client attaches `X-CSRF-Token: <token>` to all subsequent mutating requests.

---

## 3. Role-Based Access Control (RBAC)

Craftora supports 3 distinct user roles:

| Role | Access Level & Scope |
|---|---|
| `ADMIN` | Global platform oversight: approve sellers, moderate products, manage categories, override orders, view audit logs & financial reports. |
| `SELLER` | Merchant portal access: manage draft products, submit for moderation, manage inventory, view & fulfill assigned order items, export sales reports. |
| `CUSTOMER` | Storefront shopper access: manage delivery addresses, manage cart, place orders, view order history, cancel eligible unfulfilled items. |

### Role Hierarchy Middleware
- `AuthMiddleware`: Verifies active session and checks user is ACTIVE in MySQL.
- `AdminMiddleware`: Enforces `role === 'ADMIN'`.
- `SellerMiddleware`: Enforces `role === 'SELLER'`.
- `ApprovedSellerMiddleware`: Enforces `role === 'SELLER'` and `verification_status === 'APPROVED'`.
- `CustomerMiddleware`: Enforces `role === 'CUSTOMER'`.
