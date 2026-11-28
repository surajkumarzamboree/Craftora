# Craftora Seller Studio — Test Execution Report

## 1. Test Summary

- **Total Test Suites Executed:** 4
- **Vitest Unit/Component Tests:** 25 / 25 Passed (100%)
- **Playwright E2E Smoke Tests:** 2 / 2 Passed (100%)
- **Cross-Panel Integration Workflow Checks:** 16 / 16 Passed (100%)
- **TypeScript Typecheck (`tsc --noEmit`):** Passed with 0 errors
- **Production Build (`next build`):** 16 / 16 Static and Dynamic Routes compiled successfully

---

## 2. Automated Test Breakdown

### Vitest Unit & Component Specifications (`npm run test`)

| Test File | Tests | Status | Execution Time |
|---|---|---|---|
| `tests/unit/utils.test.ts` | 12 | PASSED | 23ms |
| `tests/unit/components.test.tsx` | 9 | PASSED | 55ms |
| `tests/unit/workflows.test.ts` | 4 | PASSED | 2ms |
| **Total** | **25** | **PASSED** | **2.03s** |

### Playwright E2E Smoke Tests (`npx playwright test`)

| Spec | Scenario | Status | Time |
|---|---|---|---|
| `seller-smoke.spec.ts` | Renders login page with artisan branding and quick-fill demo sellers | PASSED | 174ms |
| `seller-smoke.spec.ts` | Renders artisan partner registration multi-step wizard | PASSED | 112ms |
| **Total** | **2 Scenarios** | **PASSED** | **749ms** |

---

## 3. Production Build Matrix (`next build`)

```
Route (app)                                 Size  First Load JS
┌ ○ /                                    1.59 kB         125 kB
├ ○ /_not-found                            999 B         104 kB
├ ○ /dashboard                            115 kB         257 kB
├ ○ /earnings                            4.72 kB         147 kB
├ ○ /inventory                           5.31 kB         156 kB
├ ○ /login                               4.46 kB         148 kB
├ ○ /orders                              2.04 kB         148 kB
├ ƒ /orders/[id]                         5.28 kB         159 kB
├ ○ /products                            4.13 kB         162 kB
├ ƒ /products/[id]/edit                  6.76 kB         161 kB
├ ○ /products/new                        5.35 kB         159 kB
├ ○ /register                            5.21 kB         149 kB
├ ○ /reports                             4.54 kB         153 kB
├ ○ /settings                            4.25 kB         144 kB
├ ○ /shop                                 5.3 kB         156 kB
└ ○ /verification                         4.6 kB         139 kB
+ First Load JS shared by all             103 kB
```
