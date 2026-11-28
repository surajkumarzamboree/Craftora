# Craftora Seller Studio — Architectural Design

## 1. Architectural Overview

Craftora Seller Studio is built as an enterprise-grade Next.js 15 application utilizing the modern App Router architecture, React 19 server/client component paradigm, and TypeScript in strict mode.

```mermaid
flowchart TD
    Browser["Artisan Client Browser (Port 4001)"] --> NextRouter["Next.js 15 App Router"]
    NextRouter --> AuthGate["Authentication & Role Gate (Role == SELLER)"]
    AuthGate --> VerificationGate{"Seller Verification Status"}
    VerificationGate -- "PENDING / REJECTED" --> VerificationView["/verification Screen & /shop"]
    VerificationGate -- "APPROVED" --> StudioShell["(studio) Workbench Shell"]
    StudioShell --> Dashboard["Overview (/dashboard)"]
    StudioShell --> Products["Product Catalog (/products)"]
    StudioShell --> Inventory["Stock Management (/inventory)"]
    StudioShell --> Orders["Line-Item Fulfillment (/orders)"]
    StudioShell --> Earnings["Earnings & Reports (/earnings, /reports)"]
    StudioShell --> Shop["Shop Profile & Settings (/shop, /settings)"]
    StudioShell --> ApiClient["Axios HTTP Client (withCredentials, CSRF)"]
    ApiClient --> Backend["PHP 8.6 Micro-Framework (Port 8080)"]
    Backend --> MySQL[("MySQL 8.4 LTS Database")]
```

## 2. Directory Structure

```
seller/
├── public/                 # Static assets and icons
├── src/
│   ├── app/                # Next.js 15 App Router routes
│   │   ├── (studio)/       # Authenticated Artisan Studio routes
│   │   │   ├── dashboard/  # Live KPI telemetry and sales trends
│   │   │   ├── earnings/   # Financial calculations and payouts
│   │   │   ├── inventory/  # Dedicated stock adjustment matrix
│   │   │   ├── orders/     # Line-item order fulfillment
│   │   │   ├── products/   # Product catalog, create, edit
│   │   │   ├── reports/    # Analytics tables and CSV exports
│   │   │   ├── settings/   # Credentials & password management
│   │   │   ├── shop/       # Shop story, address, and logo
│   │   │   └── layout.tsx  # Studio layout wrapper
│   │   ├── login/          # Artisan sign-in
│   │   ├── register/       # 3-step artisan onboarding wizard
│   │   ├── verification/   # Curation status state machine
│   │   ├── globals.css     # Tailwind and theme definitions
│   │   ├── layout.tsx      # Root layout (QueryProvider, AuthProvider)
│   │   └── page.tsx        # Dynamic redirect router
│   ├── components/
│   │   ├── layout/         # Sidebar, Header, SellerLayout
│   │   └── ui/             # Button, Input, Select, Textarea, Card,
│   │                       # StatusBadge, MetricCard, ImageUploader, etc.
│   ├── context/
│   │   ├── authContext.tsx # Centralized authentication & session state
│   │   └── queryClient.tsx # TanStack Query v5 provider configuration
│   ├── lib/
│   │   ├── api.ts          # Centralized Axios client & CSRF interceptor
│   │   └── utils.ts        # Currency, date, image URL, and class mergers
│   └── types/              # Domain interfaces (Auth, Product, Order, etc.)
├── tests/
│   ├── e2e/                # Playwright end-to-end smoke tests
│   └── unit/               # Vitest unit & component test specifications
├── next.config.ts          # Next.js configuration and image remote patterns
├── tailwind.config.ts      # Custom warm artisan color token definitions
└── tsconfig.json           # Strict TypeScript configuration
```

## 3. Session & State Management

- **Session Handling:** HTTP-Only, Secure PHP session cookies (`PHPSESSID`) transmitted automatically via `withCredentials: true`.
- **CSRF Defense:** Proactive CSRF token acquisition on mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) with automatic retry on token invalidation.
- **Client Cache:** TanStack Query v5 configured with a 60-second stale time and aggressive cache invalidation upon mutation success.
