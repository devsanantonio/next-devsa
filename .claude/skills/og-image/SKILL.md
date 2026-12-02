---
name: og-image
description: Building Open Graph / social share card routes under app/api/og/ using next/og ImageResponse, the DEVSA brand helpers in lib/og-brand.tsx, and the bundled Geist fonts in lib/og-fonts.ts. Use when adding a share card for a new page or event, or debugging a card that renders with wrong fonts, missing layout, or a blank image.
---

# OG image routes

Cards live at `app/api/og/<name>/route.tsx` (note: `.tsx`, they return JSX) and render at 1200×630 via `next/og`'s `ImageResponse`.

## Skeleton

```tsx
import { ImageResponse } from "next/og"
import { BrandGradientBar, DevsaLogoMark } from "@/lib/og-brand"
import { loadBrandFonts } from "@/lib/og-fonts"

export const runtime = "nodejs"

export async function GET() {
  const fonts = await loadBrandFonts()
  return new ImageResponse(
    (
      <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column",
                    backgroundColor: "#ffffff", fontFamily: "Geist Sans" }}>
        <BrandGradientBar direction="ltr" />
        {/* content */}
        <BrandGradientBar direction="rtl" />
      </div>
    ),
    { width: 1200, height: 630, fonts }
  )
}
```

**Start from `StickerCard` in `lib/og-sticker-card.tsx`** (December 2026). It is the site's one card, taken from /follow's: dark ground, the mark's three colors across the top, a sans headline with a muted Geist Serif line under it, one plain sentence, `devsa.community/<path>` in mono with the path in the accent, and pixel stickers on the right with a white die-cut edge and a small tilt. `stickers()` loads the set (the alt mark, the color mark, the `>_` prompt, TV, FM), `stickerFonts()` the fonts. `app/api/og/code-of-conduct/route.tsx` is the smallest example; the conference cards pass their own wordmark and art.

Stickers must be PNG (public/follow/og-*.png, public/og/). On a dark card prefer the alt mark: the top edge already carries the three colors. On an event card the stickers are the hosts' own logos, so a group's event reads as the group's.

The photo cards (home, about, buildingtogether) and the campaign cards (follow, tv, fm) are hand-built in the same grammar. The old generic `OgCard` (`lib/og-card.tsx`: big logo tile, pink second line, small footer) is gone; do not rebuild it.

## Constraints that bite

**`runtime = "nodejs"` is required.** The font loader reads TTFs off disk with `node:fs/promises`; the edge runtime can't. Cards that render blank or 500 usually lost this export.

**Every element needs an explicit `display`.** Satori — the renderer behind `ImageResponse` — does not apply CSS defaults. A `<div>` with children and no `display: "flex"` renders nothing. This is the most common cause of a card that's mysteriously empty.

**Fonts must be passed in, not requested.** `loadBrandFonts()` returns Geist Sans at weights 400/500/700/800; `loadBrandMonoFonts()` returns Geist Mono at 400/500/600. Both are read from `lib/og-fonts/*.ttf` via `new URL("./og-fonts/<file>.ttf", import.meta.url)` so Next traces them into the serverless bundle. Keep one literal `new URL(...)` per file: a plain path string drops the file from the bundle, and a template (``new URL(`./og-fonts/${file}`, ...)``) is worse — Turbopack resolves it to a single asset for every call, so every card silently rendered in Geist Black at every weight, with Mono and Oswald falling back to it, until October 2026. Both loaders memoize per-instance.

Only the loaded weights exist. `fontWeight: 600` on a Geist Sans card silently falls back — use 500 or 700, or add the TTF to the loader.

**Layout is flexbox only.** No grid, no float. Use flex, explicit widths, and `gap`.

## Brand helpers

From `lib/og-brand.tsx`:

- `BrandGradientBar({ direction })` — the gradient rule; convention is `ltr` at the top, `rtl` at the bottom
- `DevsaLogoMark({ size })` — inline SVG logo
- `BRAND_GRADIENT`, `BRAND_GRADIENT_REVERSE`, `BRAND_GRADIENT_STOPS`, `LOGO_COLORS`

Accent pink is `#ef426f`. Body/muted greys in use: `#111827`, `#6b7280`, `#9ca3af`.

## Dynamic cards

For per-record cards (`og/event/[slug]`, `og/buildingtogether/[slug]`), fetch the record inside the handler and always render something — a missing document should produce a generic branded card, not a 500. A broken share image is worse than a plain one. Generic means the page's own card, never one built from the URL: the event card used to title itself from the slug's words, which let any URL mint a DEVSA-branded image. A downloadable asset (`og/event/[slug]/social`) answers 404 instead.

Remote images must be absolute URLs on hosts allow-listed in `next.config.ts`.

## Wiring it up

Point the page's metadata at the route:

```ts
export const metadata = {
  openGraph: { images: ["/api/og/your-card"] },
}
```

Use absolute `https://www.devsa.community/...` URLs where a crawler needs them — `www` is the canonical host.

## Checking your work

`pnpm dev`, then open `http://localhost:3000/api/og/your-card` directly in a browser — the route renders the PNG on its own, no social-preview tool needed.
