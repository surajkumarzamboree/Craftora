# SEO, Core Web Vitals & Performance Strategy

## 1. Rendering Optimization
- **Next.js 15 App Router**: Server-Side Rendering (SSR) for initial catalog pages and static generation for content pages (`/about`, `/categories`), guaranteeing instant First Contentful Paint (FCP).
- **Client Components**: Isolated to interactive leaves (`CartDrawer`, `ProductCard` add-to-bag button, filter controls), reducing initial bundle size. Shared client chunk is under 103 kB.

## 2. Media Strategy & Dynamic Resolution
- Remote images served via PHP Backend (`/api/v1/media/*`) are whitelisted in `next.config.ts`.
- Fallback placeholders (`/placeholder-craft.jpg`) ensure layout stability (CLS = 0) even if an external image resource is pending.

## 3. Semantic HTML & Accessibility (a11y)
- Full ARIA compliance across modal dialogues (`CartDrawer`, `AddressModal`, `CancelOrderModal`).
- Native `<form>`, `<input>`, `<label>`, and `<button>` implementations with visible focus states and proper keyboard navigation.
