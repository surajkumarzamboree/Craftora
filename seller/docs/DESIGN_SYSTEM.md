# Craftora Seller Studio — Design System

## 1. Visual Identity & Brand Philosophy

Craftora Seller Studio is crafted with an authentic, artisan-first aesthetic. Unlike generic corporate SaaS interfaces, the design system reflects the warmth, materiality, and heritage of traditional handmade goods.

### Core Color Palette

| Token | Hex Value | Semantic Usage |
|---|---|---|
| `brand-primary` | `#344B3C` | Deep Forest Green — Primary buttons, active navigation, brand accents |
| `brand-primary-hover` | `#283C2F` | Hover state for primary interactions |
| `brand-accent` | `#B87957` | Warm Terracotta — Badges, upload icons, call-to-actions |
| `brand-warm-ivory` | `#FAF9F6` | Artisan Canvas — Main background color |
| `brand-surface` | `#FFFFFF` | Card surfaces and input backgrounds |
| `brand-surface-muted`| `#F5F2EA` | Sidebar background, secondary buttons, table headers |
| `brand-border` | `#E7E1D8` | Soft warm divider and card border |
| `brand-text-primary` | `#1E2522` | Dark charcoal for maximum readability |
| `brand-text-secondary`| `#5A6560`| Secondary descriptions and metadata labels |
| `brand-text-muted` | `#88938E` | Captions, placeholders, and subtle hints |

### Status Badges & State Semantics

- **Approved / Active / Delivered:** Soft emerald (`#E8F4EC` background, `#287A50` text).
- **Pending Review / Packaging:** Soft amber (`#FFF4DE` background, `#B7791F` text).
- **Processing / Shipped:** Soft slate/violet (`#EDE9FE` background, `#6D28D9` text).
- **Drafts / Inactive:** Muted ivory (`#F5F2EA` background, `#5A6560` text).
- **Rejected / Suspended / Cancelled:** Soft crimson (`#FCECEC` background, `#B83D3D` text).

---

## 2. Reusable UI Components

- `Button`: Primary, secondary, outline, danger, ghost, accent variants with built-in SVG loading spinner.
- `Input`: Accessible labeled form inputs with validation error states and helper notes.
- `Select`: Dropdown selection styled consistently with form inputs.
- `Textarea`: Multi-line text inputs for craft descriptions and storytelling.
- `Card`: Structured container with warm border and subtle shadow.
- `MetricCard`: KPI presentation component featuring customizable accent borders (Forest, Terracotta, Amber, Blue).
- `PageHeader`: Consistent breadcrumb navigation, title, and action button bar.
- `StatusBadge`: Unified status pill mapping domain statuses to consistent colors.
- `SearchInput`: Debounced search box with built-in clear action.
- `Pagination`: Accessible page navigation with total record counters.
- `EmptyState`: Contextual illustration and call-to-action for blank views.
- `ConfirmDialog`: Modal confirmation for destructive operations.
- `ImageUploader`: Photographic showcase uploader supporting multi-file uploads and primary thumbnail selection.
