# Phase 5 Deployment Handoff & Final Integration Readiness

## 1. System Inventory & Operational Ports

| Application | Environment | Dedicated Port | Production Script | Health Check |
| :--- | :--- | :--- | :--- | :--- |
| **PHP REST Backend** | PHP 8.6 + MySQL 8.4 LTS | `8080` | `php -S 127.0.0.1:8080 -t backend/public backend/router.php` | `GET /api/v1/health` |
| **Admin Panel** | Next.js 15 (App Router) | `4010` | `npm run start` (inside `admin/`) | `GET /login` |
| **Seller Studio** | Next.js 15 (App Router) | `4001` | `npm run start` (inside `seller/`) | `GET /login` |
| **Customer Storefront** | Next.js 15 (App Router) | `4002` | `npm run start` (inside `storefront/`) | `GET /` |

## 2. Unification & Deployment Checklist for Phase 5
1. **Containerization & Reverse Proxy**:
   - Scaffold unified `docker-compose.yml` orchestrating PHP-FPM, Nginx, MySQL, and Node services.
   - Configure Nginx reverse proxy routes:
     - `/` -> Storefront (4002)
     - `/seller` -> Seller Studio (4001)
     - `/admin` -> Admin Panel (4010)
     - `/api/v1` -> PHP Backend (8080)
2. **Database Hardening**:
   - Ensure MySQL database migrations (17 tables) and initial seed data are applied via automated migration scripts.
3. **Environment Security**:
   - Rotate application session keys, set secure cookie flags (`SameSite=Lax`, `HttpOnly`), and verify production CORS origins.
4. **Academic Project Packaging**:
   - Compile final project report, user manuals for Admin, Seller, and Patron, and academic presentation slides.

---

### Phase 4 Final Status
All acceptance criteria for Phase 4 Customer Storefront development have been met and verified.

**READY FOR PHASE 5 — FINAL INTEGRATION AND DEPLOYMENT**
