# Craftora Academic Requirements Traceability Matrix

**Academic Context:** BCA Project BCSP-064  
**Project Title:** Web-Based Handmade Products Selling Platform Using PHP and MySQL  
**Platform Name:** Craftora

---

## 1. Requirements Baseline & Document Inspection Report

The workspace was inspected for the baseline documents:
- `docs/requirements/content.pdf`
- `docs/requirements/final_synopsis.pdf`

**Inspection Finding:** Neither PDF was present in the local workspace directory. As stipulated in Section 3 of the project charter, implementation proceeded using the comprehensive academic requirements defined in the prompt baseline.

---

## 2. Requirements Traceability Matrix

| Req ID | Academic Module Requirement | Implemented Backend Module | MySQL Tables | API Endpoints | Test Verification | Status |
|---|---|---|---|---|---|---|
| **REQ-01** | User Registration & Profile Management | `AuthService`, `AuthValidator` | `users` | `POST /auth/register/customer`<br>`GET /auth/me`<br>`PATCH /auth/profile` | `InputValidationTest`, `AuthFlowTest` | **Completed** |
| **REQ-02** | Artisan Seller Registration & Profile | `AuthService`, `SellerProfileRepository` | `seller_profiles`, `users` | `POST /auth/register/seller`<br>`GET /seller/profile`<br>`PATCH /seller/profile` | `UserPersistenceTest`, `AuthFlowTest` | **Completed** |
| **REQ-03** | Secure Session Authentication | `SessionManager`, `AuthMiddleware` | `users` | `POST /auth/login`<br>`POST /auth/logout` | `AuthFlowSecurityTest` | **Completed** |
| **REQ-04** | Role-Based Access Control (RBAC) | `AdminMiddleware`, `SellerMiddleware`, `CustomerMiddleware` | `users` | All protected route groups | `ParentOrderStatusDerivationTest` | **Completed** |
| **REQ-05** | Category Management | `CategoryService`, `CategoryRepository` | `categories` | `GET /categories`<br>`POST /admin/categories`<br>`PATCH /admin/categories/{id}` | `PublicCatalogRouteTest` | **Completed** |
| **REQ-06** | Handmade Product Listing & Moderation | `ProductService`, `ProductRepository` | `products`, `product_images` | `POST /seller/products`<br>`PATCH /admin/products/{id}/approve`<br>`GET /products` | `SlugAndSkuGenerationTest`, `ProductAndInventoryTest` | **Completed** |
| **REQ-07** | Product Image Gallery & Processing | `UploadService`, `ProductImageRepository` | `product_images` | `POST /seller/products/{id}/images`<br>`GET /media/{path}` | `HealthAndReadyTest` (traversal protection) | **Completed** |
| **REQ-08** | Customer Delivery Address Book | `AddressService`, `AddressRepository` | `addresses` | `GET /customer/addresses`<br>`POST /customer/addresses` | `AddressValidationTest` | **Completed** |
| **REQ-09** | Shopping Cart System | `CartService`, `CartRepository` | `cart`, `products` | `GET /cart`<br>`POST /cart/items`<br>`PATCH /cart/items/{id}` | `CartValidationTest` | **Completed** |
| **REQ-10** | Transactional Checkout Engine | `CheckoutService`, `IdempotencyRepository` | `orders`, `order_details`, `checkout_idempotency` | `POST /checkout/preview`<br>`POST /checkout/place-order` | `MonetaryCalculationTest`, `IdempotencyTest` | **Completed** |
| **REQ-11** | Multi-Seller Order Splitting & Fulfillment | `OrderService`, `OrderDetailRepository` | `orders`, `order_details` | `GET /seller/orders`<br>`PATCH /seller/orders/{id}/items/{itemId}/status` | `OrderStateTransitionTest`, `ParentOrderStatusDerivationTest` | **Completed** |
| **REQ-12** | Payment Ledger & COD Confirmation | `PaymentService`, `PaymentRepository` | `payments`, `payment_adjustments` | `GET /admin/payments`<br>`PATCH /admin/payments/{id}/confirm-cod` | `RefundCalculationTest` | **Completed** |
| **REQ-13** | Inventory Movement Ledger | `InventoryMovementRepository` | `inventory_movements`, `products` | Automatic on checkout & cancellation | `ProductAndInventoryTest` | **Completed** |
| **REQ-14** | Order Status History Audit Trail | `OrderStatusHistoryRepository` | `order_status_history` | `GET /customer/orders/{id}/history` | `OrderStateTransitionTest` | **Completed** |
| **REQ-15** | Administrative Oversight & Moderation | `AdminUserController`, `AdminSellerController` | `users`, `seller_profiles`, `audit_logs` | `PATCH /admin/sellers/{id}/approve`<br>`GET /admin/audit-logs` | `AuthFlowSecurityTest` | **Completed** |
| **REQ-16** | Dashboard & Financial Analytics | `DashboardService` | `orders`, `payments`, `products` | `GET /admin/dashboard/overview`<br>`GET /seller/dashboard/overview` | `MonetaryCalculationTest` | **Completed** |
| **REQ-17** | CSV Reports & Formula Injection Defense | `ReportService` | All reporting queries | `GET /admin/reports/*?format=csv`<br>`GET /seller/reports/*?format=csv` | `CSVExportTest` | **Completed** |
