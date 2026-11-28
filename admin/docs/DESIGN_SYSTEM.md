# Craftora Admin Panel — Design System Document

**Design Direction:** Professional Merchant Operations & Artisan Brand Heritage  
**Anti-AI-Slop Standard:** Strict enforcement of purposeful typography, tabular numerals, restrained borders, and functional hierarchy.

---

## 1. Color Palette Tokens

| Semantic Token | Hex Code | Purpose & Usage |
|---|---|---|
| `Primary` | `#344B3C` | Deep Forest Green — Primary brand color, headers, primary buttons |
| `Primary Hover` | `#283C2F` | Darker Forest Green for button hover states |
| `Primary Soft` | `#EAF0EB` | Light Sage Green for subtle active pill backgrounds and badges |
| `Sidebar` | `#283C2F` | Dark Forest Green container for persistent navigation |
| `Sidebar Active` | `#47614E` | Highlight background for active navigation routes |
| `Sidebar Text` | `#F2F4F1` | Off-white text for high contrast navigation labels |
| `Sidebar Muted` | `#A5B6A7` | Muted sage text for inactive navigation items |
| `Accent` | `#B87957` | Warm Terracotta — Selective accent for featured flags and revenue callouts |
| `Warm Ivory` | `#F8F5EF` | Background for authentication and card accents |
| `Dashboard Background`| `#F6F7F4`| Clean neutral canvas for operational pages |
| `Surface` | `#FFFFFF` | Crisp white container for operational cards and tables |
| `Surface Muted` | `#F1F3EF` | Subtle row hover backgrounds and table headers |
| `Border` | `#E8DFD1` | Warm neutral border for primary cards and dividers |
| `Neutral Border`| `#DFE4DC`| Subtle gray-green border for inputs and tables |
| `Text Primary` | `#252823` | Dark charcoal for high-contrast readable typography |
| `Text Secondary`| `#746B60`| Muted warm slate for secondary labels and subtitles |
| `Success` | `#287A50` | Muted Emerald — Approved sellers, active products, delivered orders |
| `Success Soft` | `#E8F4EC` | Soft background for success badges |
| `Warning` | `#B7791F` | Warm Amber — Pending moderation, pending verification |
| `Warning Soft` | `#FFF4DE` | Soft background for pending alert boxes |
| `Error` | `#B83D3D` | Restrained Crimson — Rejected listings, suspended accounts, cancellations |
| `Error Soft` | `#FCECEC` | Soft background for error alerts |
| `Info` | `#3568A8` | Slate Blue — Processing fulfillment items, tracking updates |
| `Info Soft` | `#EAF1FA` | Soft background for info badges |

---

## 2. Typography Hierarchy

- **Font Family:** Inter (`font-sans`), system-ui, sans-serif
- **Page Titles:** 24px (`text-2xl`), font-weight 600, tracking-tight
- **Section / Card Titles:** 16px (`text-base`), font-weight 600
- **Body Content:** 14px (`text-sm`), regular font-weight
- **Data Table Cells:** 13–14px (`text-xs` / `text-sm`)
- **Metadata & Subtitles:** 11–12px (`text-[11px]` / `text-xs`)
- **Financial / Numerical Data:** `tabular-nums font-mono` or `font-semibold tabular-nums`

---

## 3. Anti-AI-Slop Enforcement Rules

1. **No Gradients on Operational Cards:** Flat white `#FFFFFF` surfaces with subtle `#DFE4DC` borders.
2. **No Floating 3D Blobs:** Restrained artisan geometry only in the Craftora brand logo.
3. **No Decorative Bento Grids:** Grid dimensions are strictly dictated by operational information density.
4. **No Fake Growth Badges:** Numerical values reflect actual database aggregations.
5. **No Blind Glassmorphism:** Solid, accessible backdrops ensuring WCAG AA contrast compliance.
