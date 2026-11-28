# Craftora Admin Panel

**Craftora Administration & Merchant Operations Console**  
Academic Context: BCA Academic Project — BCSP-064  
Technology Stack: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, TanStack React Query v5, Recharts, Lucide Icons, Sonner.

---

## 1. Overview

The Craftora Admin Panel is an operational workspace designed for marketplace administrators to monitor platform health, verify artisan seller profiles, moderate handmade product catalog listings, inspect multi-seller checkout orders, review financial transactions, and stream analytical CSV reports.

The application communicates exclusively with the Craftora PHP 8.6 backend on port `8080` via RESTful JSON APIs protected by PHP session cookies (`craftora_session`) and CSRF tokens (`X-CSRF-Token`).

---

## 2. Environment Configuration

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configured variables:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:4000
NEXT_PUBLIC_APP_NAME=Craftora Admin
NEXT_PUBLIC_CURRENCY=INR
NEXT_PUBLIC_TIMEZONE=Asia/Kolkata
```

---

## 3. Scripts & Execution Commands

Run from inside the `admin/` directory:

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server on port 4000 |
| `npm run build` | Compile optimized production build |
| `npm run start` | Run production Next.js server on port 4000 |
| `npm run lint` | Run ESLint syntax and standards check |
| `npm run typecheck` | Execute TypeScript `tsc --noEmit` strict validation |
| `npm run test` | Run Vitest unit & component test suite |
| `npm run test:e2e` | Run Playwright browser automation tests |
| `npm run format` | Prettier code formatter |

---

## 4. Port Allocation Contract

- **Admin Panel URL:** `http://localhost:4000`
- **Backend API URL:** `http://localhost:8080/api/v1`
- **MySQL Database:** `127.0.0.1:3306`

---

## 5. Troubleshooting & Integration Notes

- **Port 4000 Occupied:** Check if an existing Node.js process is using port 4000 before running.
- **CSRF Token Mismatch:** The Axios client automatically fetches and refreshes the CSRF token on boot and retries on token expiration.
- **Session Expiration:** If an API call returns `401 Unauthorized`, the client redirects to `/login`.
