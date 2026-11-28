# Craftora Design System & Visual Identity

**Brand Name:** Craftora  
**Tagline:** Thoughtfully made. Meaningfully owned.  
**Academic Context:** BCA Academic Project BCSP-064 — Web-Based Handmade Products Selling Platform

---

## 1. Brand Personality & Visual Philosophy

Craftora is an authentic, human-centered marketplace for genuine handcrafted goods. Its design philosophy balances warmth and artisan heritage with contemporary usability.

- **Warm & Organic:** Earthy tones inspired by raw terracotta, unbleached cotton, riverbed clay, and natural timbers.
- **Editorial & Refined:** High-contrast serif typography for discovery storytelling paired with crisp sans-serif for commerce utilities.
- **Minimal & Trustworthy:** Clean spacious layouts that allow the artisan products and authentic textures to take center stage.
- **Anti-AI-Slop:** Zero generic purple gradients, zero glassmorphic blurs, zero oversized bubbly cards. Every design element serves a functional purpose.

---

## 2. Core Color Palette

| Token | Hex | RGB | Usage |
|---|---|---|---|
| `primary` | `#344B3C` | `rgb(52, 75, 60)` | Primary brand identity, primary CTA buttons |
| `primary-hover` | `#283C2F` | `rgb(40, 60, 47)` | Button hover and active states |
| `primary-soft` | `#EAF0EB` | `rgb(234, 240, 235)` | Selected navigation items, badge backgrounds |
| `background` | `#F8F5EF` | `rgb(248, 245, 239)` | Warm ivory storefront page background |
| `dashboard-bg` | `#F6F7F4` | `rgb(246, 247, 244)` | Neutral high-density dashboard background |
| `surface` | `#FFFFFF` | `rgb(255, 255, 255)` | Elevated surface cards, inputs, data tables |
| `accent` | `#B87957` | `rgb(184, 121, 87)` | Terracotta brand accent, price highlights |
| `border` | `#E8DFD1` | `rgb(232, 223, 209)` | Subtle dividers and component outlines |
| `text-primary` | `#252823` | `rgb(37, 40, 35)` | High-contrast body text and headings |
| `text-secondary` | `#746B60` | `rgb(116, 107, 96)` | Metadata, captions, secondary information |
| `success` | `#287A50` | `rgb(40, 122, 80)` | Positive states, active/approved indicators |
| `warning` | `#B7791F` | `rgb(183, 121, 31)` | Pending moderation, low stock warnings |
| `error` | `#B83D3D` | `rgb(184, 61, 61)` | Validation failures, cancelled states |
| `information` | `#3568A8` | `rgb(53, 104, 168)` | System information and status notes |

---

## 3. Typography Hierarchy

### Customer Storefront (`http://localhost:4002`)
- **Display & Headings:** `Playfair Display`, serif.
- **Body & Controls:** `Inter`, sans-serif.

### Admin & Seller Operational Portals (`http://localhost:4000`, `4001`)
- **Headings, Tables, Navigation, Controls:** `Inter`, sans-serif for maximum data density and legibility.

### Scale:
- `text-xs`: 12px (0.75rem) — Table badges, captions
- `text-sm`: 14px (0.875rem) — Form inputs, table cells, secondary metadata
- `text-base`: 16px (1.00rem) — Body prose, default buttons
- `text-lg`: 18px (1.125rem) — Card titles, subheadings
- `text-xl`: 20px (1.25rem) — Section headings
- `text-2xl`: 24px (1.50rem) — Modal headers, dashboard titles
- `text-3xl`: 30px (1.875rem) — Editorial collection headers
- `text-4xl`: 36px (2.25rem) — Storefront hero banner title

---

## 4. Spacing System

Strict adherence to a 4px/8px incremental grid:
- `4px` (`space-1`) — Micro gaps between icon and text
- `8px` (`space-2`) — Input internal padding, badge padding
- `12px` (`space-3`) — Button vertical padding, compact form gaps
- `16px` (`space-4`) — Card internal padding, default gaps
- `20px` (`space-5`) — Table cell horizontal padding
- `24px` (`space-6`) — Container margins, section spacing in dashboards
- `32px` (`space-8`) — Grid gutters between product cards
- `48px` (`space-12`) — Space between major content blocks
- `64px` (`space-16`) — Storefront hero section vertical padding

---

## 5. Border Radius

- **Small controls & badges:** `6px`
- **Buttons, form inputs, dropdowns:** `8px`
- **Cards, table containers, panels:** `10px` – `12px`
- **Editorial hero cards:** Up to `16px` maximum
- *Forbidden:* Completely circular/bubbly cards (`24px+`) or indiscriminate pill buttons for all controls.

---

## 6. Mandatory Anti-AI-Slop Guidelines (Phases 2, 3, 4)

1. **NO Generic Gradients:** No purple-to-blue neon gradient backgrounds.
2. **NO Glassmorphism:** Avoid opaque blurred frosted glass (`backdrop-filter: blur(20px)`) across functional operational interfaces.
3. **NO Excessive Bento Grids:** Do not force every single paragraph or number into an arbitrary multi-colored bento card.
4. **NO Emoji-Based UI:** Functional buttons must use clean line icons (Lucide/Feather style), not emojis.
5. **Real Product Photography:** Use authentic handmade artisan items with materials, natural textures, and clear dimensions.
6. **Data Density in Portals:** Operational dashboards (Admin and Seller) must prioritize compact tables, clean filters, and actionable alerts over vast empty whitespace.
