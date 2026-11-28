# Craftora — Handmade Products Selling Platform

## BCA BCSP-064 Academic Project
**Academic Project Title:** Web-Based Handmade Products Selling Platform Using PHP and MySQL  
**Project Name:** Craftora  
**Technology Stack:** PHP 8.6+, MySQL 8.4 LTS, Composer, Vanilla JS / REST APIs

---

## Architecture Overview
Craftora is organized as a modular monorepo:
- `backend/` — Core PHP 8.6+ REST API backend with layered architecture (Controllers, Services, Repositories, Middleware, PDO).
- `admin/` — Admin management dashboard (Scheduled for Phase 2).
- `seller/` — Seller artisan merchant portal (Scheduled for Phase 3).
- `storefront/` — Customer e-commerce storefront (Scheduled for Phase 4).
- `docs/` — System design, database dictionary, DFDs, ER diagrams, and requirements traceability.

---

## Phase 1: Backend Setup & Execution
Detailed setup, database migrations, seeding, and API documentation are located in [`backend/README.md`](backend/README.md).

### Quick Start
```bash
cd backend
composer install
composer env:check
composer migrate
composer seed
composer serve
```
Backend runs at `http://localhost:8080` (API Base: `http://localhost:8080/api/v1`).
