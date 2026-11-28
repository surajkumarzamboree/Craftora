# API Integration Contract

The Customer Storefront communicates with the PHP backend REST API on `http://localhost:8080/api/v1`.

## 1. Authentication & Security Headers
All mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) require:
- Cookie: `craftora_session=<session_id>`
- Header: `X-CSRF-Token: <token>` (obtained via `GET /auth/csrf`)
- Header: `X-Requested-With: XMLHttpRequest`

## 2. Key Endpoint Matrix

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `GET` | `/auth/csrf` | Fetches active CSRF token |
| | `POST` | `/auth/login` | Authenticates patron and creates session |
| | `POST` | `/auth/register/customer` | Registers new customer account |
| | `GET` | `/auth/me` | Validates session identity and role |
| | `POST` | `/auth/logout` | Terminates active patron session |
| **Catalog** | `GET` | `/products` | Retrieves paginated active products with filtering |
| | `GET` | `/products/{slug}` | Retrieves product detail, artisan shop, images |
| | `GET` | `/products/featured` | Retrieves curated artisan showcase products |
| | `GET` | `/categories` | Lists all active craft tradition categories |
| | `GET` | `/categories/{slug}` | Retrieves category details and products |
| | `GET` | `/sellers/{slug}` | Retrieves public artisan workshop profile |
| **Cart** | `GET` | `/cart` | Retrieves current user shopping bag |
| | `POST` | `/cart/items` | Adds artisan product to bag with quantity |
| | `PATCH` | `/cart/items/{productId}` | Updates item quantity |
| | `DELETE` | `/cart/items/{productId}` | Removes item from bag |
| | `DELETE` | `/cart` | Clears all items in bag |
| **Addresses** | `GET` | `/customer/addresses` | Lists all saved delivery destinations |
| | `POST` | `/customer/addresses` | Creates new delivery address |
| | `PUT` | `/customer/addresses/{id}` | Updates existing delivery address |
| | `DELETE` | `/customer/addresses/{id}` | Removes delivery address |
| | `PATCH` | `/customer/addresses/{id}/default` | Sets address as default |
| **Checkout** | `POST` | `/checkout/preview` | Validates bag stock, calculates shipping & totals |
| | `POST` | `/checkout/place-order` | Transactional order placement with idempotency key |
| **Orders** | `GET` | `/customer/orders` | Retrieves paginated order history |
| | `GET` | `/customer/orders/{id}` | Retrieves full order detail with line items |
| | `GET` | `/customer/orders/{id}/history` | Retrieves chronological status event timeline |
| | `POST` | `/customer/orders/{id}/cancel` | Customer-initiated order cancellation |
