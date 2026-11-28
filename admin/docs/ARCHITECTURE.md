# Craftora Admin Panel — Architecture Document

**Version:** 1.0.0  
**Framework:** Next.js 15 App Router  
**Styling:** Tailwind CSS with semantic design tokens  
**State Management:** TanStack React Query v5 + React Context  

---

## 1. Directory Structure & Feature Organization

The application uses a feature-based architecture where each domain contains its API calls, types, components, and hooks:

```
admin/src/
|-- app/
|   |-- (auth)/
|   |   `-- login/page.tsx             # Administrator authentication
|   |-- (dashboard)/
|   |   |-- layout.tsx                 # Protected dashboard shell
|   |   |-- dashboard/page.tsx         # KPIs, sales chart, recent orders
|   |   |-- customers/page.tsx         # Customer management & status toggle
|   |   |-- sellers/
|   |   |   |-- page.tsx               # Seller verification list
|   |   |   `-- [id]/page.tsx          # Seller detail, KYC & products
|   |   |-- categories/page.tsx        # Category CRUD & banner uploads
|   |   |-- products/
|   |   |   |-- page.tsx               # Moderation queue & catalog
|   |   |   `-- [id]/page.tsx          # Product inspection & approval
|   |   |-- orders/
|   |   |   |-- page.tsx               # Orders listing
|   |   |   `-- [id]/page.tsx          # Multi-seller fulfillment details
|   |   |-- payments/page.tsx          # Transactions & COD confirmation
|   |   |-- reports/page.tsx           # Analytical reports & CSV streaming
|   |   |-- audit-logs/page.tsx        # Immutable security audit trail
|   |   `-- settings/page.tsx          # Admin profile & password update
|   |-- globals.css                    # Tailwind semantic theme variables
|   `-- layout.tsx                     # Root provider tree
|-- components/
|   |-- brand/Logo.tsx                 # Authentic Craftora SVG wordmark
|   |-- layout/                        # Sidebar, TopHeader, AdminLayout
|   `-- ui/                            # 20+ Reusable accessible UI primitives
|-- features/                          # Domain API clients and state
|   |-- auth/
|   |-- dashboard/
|   |-- customers/
|   |-- sellers/
|   |-- categories/
|   |-- products/
|   |-- orders/
|   |-- payments/
|   |-- reports/
|   `-- audit-logs/
|-- lib/
|   |-- api/client.ts                  # Axios client with CSRF interceptor
|   `-- utils.ts                       # Currency, date, and media formatters
|-- providers/
|   `-- QueryProvider.tsx              # TanStack QueryClient setup
|-- constants/
|   `-- status.ts                      # Centralized status presentation mapping
`-- types/
    `-- index.ts                       # Complete TypeScript contracts
```

---

## 2. API Client & Authentication Flow

1. **HttpOnly Cookie Handling:** All requests use `withCredentials: true` to forward the `craftora_session` cookie issued by PHP on port 8080.
2. **CSRF Handshake:**
   - Safe HTTP requests (`GET`, `HEAD`, `OPTIONS`) proceed directly.
   - Mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) trigger the Axios request interceptor.
   - The interceptor fetches `GET /api/v1/auth/csrf`, extracts `csrfToken`, caches it in memory, and appends `X-CSRF-Token: <token>`.
   - On `403 CSRF_TOKEN_MISMATCH`, the token is evicted from memory, refetched once, and the request is safely retried.
3. **Session Restoration:**
   - On application boot, `AuthProvider` invokes `authApi.me()`.
   - If authenticated as `ADMIN`, user state is restored.
   - If not authenticated, unauthenticated visits to protected dashboard routes are redirected to `/login` without visual flashes.

---

## 3. Server State vs Local State

- **Server State:** Handled via `@tanstack/react-query`. Caching time is configured for 1 minute with automatic background refetching and targeted mutation cache invalidation.
- **Local State:** React state hooks for filter selections, modals, and input debouncing.
