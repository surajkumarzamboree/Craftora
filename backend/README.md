# Craftora — Backend Service

Production-quality RESTful backend API for **Craftora**, a web-based handmade products selling platform developed for the BCA academic project BCSP-064.

---

## Key Features

- **Custom PHP 8.6 Micro-framework**: Lightweight, object-oriented MVC architecture without heavy third-party full-stack frameworks. Built for clean academic demonstration and production reliability.
- **Strict Typing & PSR Compliance**: Strictly typed throughout (`declare(strict_types=1);`), adhering to PSR-4 autoloading and PSR-12 coding style.
- **Enterprise Database Architecture**: 17 InnoDB tables with full referential integrity, foreign keys, cascade protections, and indexes for fast queries.
- **Safe Database Migrations & Seeders**: 17 versioned, reversible migrations tracked in `schema_migrations`, plus a rich development seeder generating authentic artisanal products and multi-order states.
- **Multi-Seller Checkout Engine**: Transactional order processing with `SELECT ... FOR UPDATE` row locks, server-side price recalculation, atomic stock deduction, and deadlock auto-retry.
- **Independent Seller Fulfillment**: Granular per-item seller fulfillment pipeline with automatic state synchronization up to the parent customer order.
- **Robust Security**:
  - Session-based authentication via secure `craftora_session` cookies.
  - Session fixation defense (`session_regenerate_id(true)` upon privilege changes).
  - CSRF double-submit token protection.
  - Role-Based Access Control (Admin, Seller, Customer, Public).
  - Formula injection defense on CSV exports (escaping `=`, `+`, `-`, `@`).
  - Strict upload validation (MIME type sniffing, dimensions check, GD re-encoding to strip malicious EXIF payloads).
- **Comprehensive API Documentation**: Complete OpenAPI 3.0.3 specification (`backend/docs/openapi.yaml`) and Postman Collection (`backend/docs/postman_collection.json`).

---

## System Requirements

- **PHP**: 8.6.0+ (compatible with 8.4+) with extensions:
  - `pdo`, `pdo_mysql`, `fileinfo`, `gd`, `zip`, `intl`, `mbstring`, `openssl`, `curl`
- **Composer**: 2.x
- **MySQL**: 8.4 LTS
- **OS**: Microsoft Windows (or Linux/macOS)

---

## Port Allocation

| Service | Port | Base URL |
|---|---:|---|
| **Craftora API** | **8080** | `http://localhost:8080/api/v1` |
| MySQL Database | 3306 | `127.0.0.1:3306` |
| Admin Panel (Phase 4) | 4000 | `http://localhost:4000` |
| Seller Panel (Phase 3) | 4001 | `http://localhost:4001` |
| Customer Storefront (Phase 2) | 4002 | `http://localhost:4002` |
| *Node.js Backend (Unrelated)* | *8000* | *Untouched* |

---

## Quick Start Guide

### 1. Configure Environment

Copy the example environment configuration:

```powershell
cd backend
copy .env.example .env
copy .env.testing.example .env.testing
```

Open `.env` in your editor and configure your MySQL password:

```ini
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=craftora
DB_TEST_DATABASE=craftora_test
DB_USERNAME=craftora_app
DB_PASSWORD="your_actual_mysql_password_here"
```

### 2. Verify System Environment

Run the automated diagnostic check to ensure all extensions, ports, and permissions are verified:

```powershell
composer env:check
# Or: php scripts/verify-environment.php
```

### 3. Run Database Migrations

Apply the 17 numbered database migrations:

```powershell
composer migrate
# Or: php scripts/migrate.php
```

To roll back the last migration or fresh-install:

```powershell
composer migrate:rollback
composer migrate:fresh
```

### 4. Seed Development Data

Populate the database with demo accounts, 8 categories, 23 handmade products, customer addresses, multi-item orders, payments, and audit logs:

```powershell
composer seed
# Or: php scripts/seed.php
```

### 5. Create / Ensure Administrator Account

Create an admin account interactively or using defaults:

```powershell
composer admin:create
# Or: php scripts/create-admin.php
```

Default credentials seeded:
- **Admin**: `admin@craftora.local` / `Admin@Craftora2026!`
- **Approved Seller**: `artisan@claycrafts.local` / `Seller@Craftora2026!`
- **Customer**: `priya.sharma@example.com` / `Customer@Craftora2026!`

### 6. Start the API Development Server

Start the local server bound to `127.0.0.1:8080`:

```powershell
composer serve
# Or: php -S 127.0.0.1:8080 -t public router.php
```

Health check endpoint:
```text
GET http://localhost:8080/api/v1/health
```

---

## Testing & Quality Assurance

Run the automated test suite, syntax linter, and static analyzer:

```powershell
# Run all unit, feature, and integration tests
composer test

# Run syntax linter across all PHP files
composer lint

# Run static analysis
composer analyse
```

---

## Directory Structure

```text
backend/
├── app/
│   ├── Controllers/    # REST API Controllers (Admin, Seller, Customer, Auth, Public)
│   ├── Core/           # Application kernel, Router, Container, Database, Request, Response
│   ├── Enums/          # Strictly-typed PHP 8.1+ Enums (OrderStatus, PaymentStatus, etc.)
│   ├── Exceptions/     # Domain and HTTP error hierarchy
│   ├── Middleware/     # Auth, RBAC, CSRF, CORS, Rate Limiting
│   ├── Models/         # Data transfer representations
│   ├── Repositories/   # Database access layer using prepared statements
│   ├── Services/       # Core business logic (Checkout, Order, Payment, Auth, Uploads)
│   ├── Support/        # Helpers (SessionManager, CSRF)
│   └── Validators/     # Input validation rules
├── config/             # Environment configuration definitions
├── database/
│   ├── migrations/     # 17 versioned, atomic migration files
│   ├── seeders/        # Comprehensive test and demo data seeder
│   ├── schema.sql      # Full database DDL snapshot
│   └── seed.sql        # Standalone SQL seed script
├── docs/               # Architecture, API, and OpenAPI specifications
├── public/             # Document root (index.php, .htaccess, router.php, uploads/)
├── routes/             # Grouped API routes (auth, customer, seller, admin, public)
├── scripts/            # CLI utilities (migrate, seed, verify, lint, analyse, serve)
├── storage/            # Logs, temporary files, session storage
└── tests/              # Unit, integration, and feature test suites
```

---

## API Endpoints Reference

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/health` | System health and status check | Public |
| `POST` | `/api/v1/auth/login` | Session login with CSRF token issuance | Public |
| `POST` | `/api/v1/auth/register` | Customer registration | Public |
| `POST` | `/api/v1/auth/register-seller` | Seller application with shop details | Public |
| `POST` | `/api/v1/auth/logout` | Session invalidation | Authenticated |
| `GET` | `/api/v1/auth/me` | Current authenticated user profile | Authenticated |
| `GET` | `/api/v1/marketplace/products` | Browse catalog with filter & pagination | Public |
| `GET` | `/api/v1/marketplace/categories` | Browse category hierarchy | Public |
| `GET` | `/api/v1/customer/cart` | View current user shopping cart | Customer |
| `POST` | `/api/v1/customer/cart/items` | Add product to cart | Customer |
| `POST` | `/api/v1/customer/checkout` | Multi-seller transactional order placement | Customer |
| `GET` | `/api/v1/seller/orders` | View seller's assigned order items | Seller |
| `PUT` | `/api/v1/seller/orders/{id}/status`| Update item fulfillment status | Seller |
| `GET` | `/api/v1/admin/dashboard` | Platform metrics and GMV stats | Admin |
| `POST` | `/api/v1/admin/sellers/{id}/verify`| Approve or reject seller application | Admin |
