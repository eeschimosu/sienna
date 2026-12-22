# Sienna Brand Identity

## Core Visual Rule

**Warm cream parchment (`#FAF9F5`) is the default everywhere.** All 30 shipped configs and API exports are light. The website offers an opt-in Sienna Dark preview (warm umber `#211813`, never neutral grey or black) that never follows the OS setting.
Burnt sienna terracotta (`#D77757`) is the sole loud accent; charcoal ink (`#1a1a1a`) delivers 16.5:1 WCAG AAA readability; borders and inactive chrome use warm stone grays (`#d5d0c8`, `#b0a99e`) instead of cold neutral grays.

## Brand Assets

| Asset | Path | Spec |
|---|---|---|
| Hero Lithograph Plate | [`docs/assets/sienna-hero-plate.jpg`](assets/sienna-hero-plate.jpg) | 16:9 warm parchment lithograph with burnt-sienna mineral stones, ochre halftone dust, and charcoal/sage compass arcs; upper-center >55% clear for display typography |
| Master App Icon | [`docs/assets/sienna-app-icon-1024.png`](assets/sienna-app-icon-1024.png) | 1024x1024 PNG: sculptural terracotta disk intersecting matte charcoal crescent on cream paper; also exported at 512/192/180/128px for PWA, iOS AppIcon, Android Adaptive Icon, and Chrome theme |
| Dynamic OG Specimen | `/api/og.svg` (served by [`app/worker/index.ts`](../app/worker/index.ts)) | 1200x630 live SVG specimen card showing Parchment, Terracotta, Ink AAA ratio, and Sage swatches (even reflects custom `?h=&w=&p=` Pigment Lab URLs!) |

## Typography System

- **Display & UI Sans**: `Bricolage Grotesque` (400–800, tight display tracking `-0.035em`).
- **Code & Terminal Mono**: `JetBrains Mono` (400–600, `tabular-nums`).
- **Scale discipline**: 3 body sizes (`14px` UI/meta, `16px` prose, `28px` section headings), monumental fluid `h1` (`clamp(3.6rem, 8.2vw, 7rem)`), sentence-case labels, zero decorative eyebrows or non-interactive chips.
