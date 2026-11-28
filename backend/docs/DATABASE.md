# Craftora Database Architecture & Data Dictionary

**Academic Project:** Web-Based Handmade Products Selling Platform Using PHP and MySQL (BCA BCSP-064)  
**Database Engine:** MySQL 8.4 LTS / InnoDB / `utf8mb4_unicode_ci`

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    users ||--o| seller_profiles : "has one"
    users ||--o{ products : "sells"
    users ||--o{ addresses : "has multiple"
    users ||--o{ cart : "owns"
    users ||--o{ orders : "places"
    users ||--o{ audit_logs : "triggers"
    categories ||--o{ products : "categorizes"
    products ||--o{ product_images : "contains"
    products ||--o{ cart : "added to"
    products ||--o{ order_details : "snapshot in"
    products ||--o{ inventory_movements : "tracked by"
    orders ||--o{ order_details : "contains"
    orders ||--o{ payments : "paid by"
    orders ||--o{ order_status_history : "tracks"
    orders ||--o| checkout_idempotency : "guarded by"
    payments ||--o{ payment_adjustments : "adjusted by"
    order_details ||--o{ order_status_history : "status tracked"

    users {
        bigint id PK
        string name
        string email UK
        string password_hash
        string phone
        enum role
        enum status
        datetime created_at
    }

    seller_profiles {
        bigint id PK
        bigint user_id FK,UK
        string shop_name
        string shop_slug UK
        text business_address
        string city
        string state
        enum verification_status
    }

    categories {
        bigint id PK
        string name UK
        string slug UK
        enum status
        int sort_order
    }

    products {
        bigint id PK
        bigint seller_id FK
        bigint category_id FK
        string name
        string slug UK
        string sku UK
        decimal price
        int stock_quantity
        enum status
        enum moderation_status
        boolean is_featured
    }

    orders {
        bigint id PK
        string order_number UK
        bigint user_id FK
        decimal subtotal
        decimal total_amount
        enum payment_method
        enum payment_status
        enum order_status
        json delivery_address_snapshot
    }

    order_details {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        bigint seller_id FK
        string product_name_snapshot
        decimal unit_price
        int quantity
        decimal subtotal
        enum fulfillment_status
    }

    payments {
        bigint id PK
        bigint order_id FK
        enum payment_method
        string transaction_reference UK
        decimal amount
        enum status
    }
```

---

## 2. Comprehensive Data Dictionary

### 2.1 Table: `users`
System user directory spanning Administrators, Artisans (Sellers), and Shoppers (Customers).

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Unique user identifier |
| `name` | VARCHAR(150) | NOT NULL | Full name of account holder |
| `email` | VARCHAR(191) | NOT NULL, UNIQUE | Unique normalized lowercase email |
| `password_hash` | VARCHAR(255) | NOT NULL | `password_hash(..., PASSWORD_DEFAULT)` |
| `phone` | VARCHAR(20) | NOT NULL | Contact telephone / mobile number |
| `role` | ENUM | NOT NULL ('ADMIN', 'SELLER', 'CUSTOMER') | System authorization level |
| `status` | ENUM | NOT NULL DEFAULT 'ACTIVE' ('ACTIVE', 'INACTIVE', 'SUSPENDED') | Lifecycle account state |
| `email_verified_at`| DATETIME | NULLABLE | Verification timestamp |
| `last_login_at` | DATETIME | NULLABLE | Last successful authentication |
| `created_at` | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP | Account registration timestamp |
| `updated_at` | DATETIME | NOT NULL | Last update timestamp |
| `deleted_at` | DATETIME | NULLABLE | Soft deletion marker |

### 2.2 Table: `seller_profiles`
Artisan merchant store profiles and administrator verification status.

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Profile record ID |
| `user_id` | BIGINT UNSIGNED | NOT NULL, UNIQUE, FK -> users.id | Seller account reference |
| `shop_name` | VARCHAR(150) | NOT NULL | Public storefront brand name |
| `shop_slug` | VARCHAR(160) | NOT NULL, UNIQUE | URL-safe shop route identifier |
| `description` | TEXT | NULLABLE | Story and bio of artisan studio |
| `logo_path` | VARCHAR(255) | NULLABLE | Relative storage path to shop logo |
| `business_address`| TEXT | NOT NULL | Workshop / business address |
| `city` | VARCHAR(100) | NOT NULL | City of origin |
| `state` | VARCHAR(100) | NOT NULL | State of origin |
| `postal_code` | VARCHAR(20) | NOT NULL | Postal / PIN code |
| `verification_status`| ENUM | NOT NULL DEFAULT 'PENDING' ('PENDING', 'APPROVED', 'REJECTED') | Admin verification state |
| `rejection_reason`| TEXT | NULLABLE | Admin reason if rejected |
| `approved_by` | BIGINT UNSIGNED | NULLABLE, FK -> users.id | Administrator who approved |
| `approved_at` | DATETIME | NULLABLE | Approval timestamp |

### 2.3 Table: `categories`
Marketplace taxonomy and product classifications.

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Category identifier |
| `name` | VARCHAR(100) | NOT NULL, UNIQUE | Category title |
| `slug` | VARCHAR(120) | NOT NULL, UNIQUE | URL slug |
| `description` | TEXT | NULLABLE | Category editorial description |
| `image_path` | VARCHAR(255) | NULLABLE | Category cover illustration |
| `status` | ENUM | NOT NULL DEFAULT 'ACTIVE' ('ACTIVE', 'INACTIVE') | Active visibility state |
| `sort_order` | INT | NOT NULL DEFAULT 0 | Display sequence priority |
| `deleted_at` | DATETIME | NULLABLE | Soft deletion marker |

### 2.4 Table: `products`
Handmade product listings created by verified artisans.

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Product ID |
| `seller_id` | BIGINT UNSIGNED | NOT NULL, FK -> users.id | Owning artisan merchant |
| `category_id` | BIGINT UNSIGNED | NOT NULL, FK -> categories.id | Assigned product category |
| `name` | VARCHAR(200) | NOT NULL | Product title |
| `slug` | VARCHAR(220) | NOT NULL, UNIQUE | URL slug |
| `sku` | VARCHAR(64) | NOT NULL, UNIQUE | Stock keeping unit |
| `short_description`| VARCHAR(500) | NULLABLE | Card summary teaser |
| `description` | TEXT | NOT NULL | Comprehensive handmade details |
| `price` | DECIMAL(10,2) | NOT NULL, CHECK (price > 0) | Unit price in INR |
| `stock_quantity` | INT | NOT NULL DEFAULT 0, CHECK (stock_quantity >= 0) | Real-time available units |
| `material` | VARCHAR(150) | NULLABLE | Raw materials used |
| `dimensions` | VARCHAR(150) | NULLABLE | Physical size measurements |
| `weight` | VARCHAR(100) | NULLABLE | Weight indication |
| `care_instructions`| TEXT | NULLABLE | Artisan care guide |
| `status` | ENUM | NOT NULL DEFAULT 'DRAFT' ('DRAFT', 'ACTIVE', 'INACTIVE') | Seller toggle state |
| `moderation_status`| ENUM | NOT NULL DEFAULT 'PENDING' ('PENDING', 'APPROVED', 'REJECTED') | Admin moderation state |
| `is_featured` | TINYINT(1) | NOT NULL DEFAULT 0 | Storefront highlight flag |

### 2.5 Table: `orders`
Master customer orders supporting items from multiple sellers.

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Internal order ID |
| `order_number` | VARCHAR(32) | NOT NULL, UNIQUE | Human-readable order number (e.g. CRT-2026-000101) |
| `user_id` | BIGINT UNSIGNED | NOT NULL, FK -> users.id | Customer who placed order |
| `subtotal` | DECIMAL(10,2) | NOT NULL | Server-calculated items subtotal |
| `shipping_amount` | DECIMAL(10,2) | NOT NULL DEFAULT 0.00 | Shipping fee |
| `total_amount` | DECIMAL(10,2) | NOT NULL | Grand payable total |
| `currency` | VARCHAR(3) | NOT NULL DEFAULT 'INR' | ISO currency code |
| `payment_method` | ENUM | NOT NULL ('CASH_ON_DELIVERY', 'DEMO_ONLINE') | Selected checkout payment |
| `payment_status` | ENUM | NOT NULL DEFAULT 'PENDING' | Aggregate payment status |
| `order_status` | ENUM | NOT NULL DEFAULT 'PENDING' | Derived master fulfillment state |
| `delivery_address_snapshot`| JSON | NOT NULL | Immutable customer address snapshot |
| `customer_notes` | TEXT | NULLABLE | Optional delivery instructions |

### 2.6 Table: `order_details`
Individual purchased products split per seller for independent fulfillment.

| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Order item detail ID |
| `order_id` | BIGINT UNSIGNED | NOT NULL, FK -> orders.id | Parent master order |
| `product_id` | BIGINT UNSIGNED | NOT NULL, FK -> products.id | Catalog product reference |
| `seller_id` | BIGINT UNSIGNED | NOT NULL, FK -> users.id | Fulfilling artisan seller |
| `product_name_snapshot`| VARCHAR(200)| NOT NULL | Immutable product title at purchase |
| `product_image_snapshot`| VARCHAR(255)| NULLABLE | Primary image at purchase |
| `sku_snapshot` | VARCHAR(64) | NOT NULL | SKU at purchase |
| `quantity` | INT | NOT NULL, CHECK (quantity > 0) | Quantity purchased |
| `unit_price` | DECIMAL(10,2) | NOT NULL | Unit price at purchase |
| `subtotal` | DECIMAL(10,2) | NOT NULL | Item subtotal (price * qty) |
| `fulfillment_status`| ENUM | NOT NULL DEFAULT 'PENDING' | Status managed by seller |
| `cancellation_reason`| TEXT | NULLABLE | Reason if item is cancelled |

### 2.7 Supporting Tables
- `payments`: Transaction ledger linking order, method, transaction reference, and paid timestamp.
- `payment_adjustments`: Simulated refund tracking with references and audit trails.
- `order_status_history`: Complete state transition audit trail with timestamps and actors.
- `audit_logs`: Administrative and security action logs with JSON metadata.
- `checkout_idempotency`: Unique `(user_id, idempotency_key)` protection against double checkout.
- `inventory_movements`: Stock movement ledger recording previous, new, and delta quantities.
- `rate_limits`: Database-backed rate limiting per IP and route.
