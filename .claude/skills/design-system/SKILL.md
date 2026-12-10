---
name: design-system
description: The site's heading style (Semibold with a Geist Serif clause, no eyebrows on marketing pages), spacing, cards and color-contrast floors. Load before adding or restyling a marketing section, or when a section looks out of step with the ones around it.
---

# Design system

There was no written one. Every section hardcoded its own class strings, so
consistency was maintained by copy-paste — and the failure mode is copying from
the wrong page. That is exactly how the homepage's conferences section ended up
with an eyebrow a size smaller and in a different typeface from its neighbours:
it was built out of `/events` and inherited that page's idiom.

Measured on the homepage before this was written: **six different eyebrow
definitions** and **five different h2 definitions**, on one page.

## Marketing pages have no eyebrow; event and brand pages keep the mono one

**Marketing pages** — the homepage, About, Building Together, the `/events`
calendar page, `/fm`, `/sponsor` — open a section with its heading alone. No
uppercase label above it, and no tab-colour bar above that. Vercel-style
restraint (November 2026): the heading carries the section, and the photo or the
data does the rest. The marketing sans eyebrow this file used to prescribe
(`text-sm md:text-base font-medium uppercase tracking-[0.2em]`) is retired; a
section built from an older page will bring it back with it, so take it out.

Small uppercase *data* labels are a different thing and stay: a table's row
heads, "How we counted: …", a figure's caption. They label a number, not a
section.

**Event and brand pages** — the four conference routes — keep their mono label,
because mono *is* the brand grammar there (Access Granted's terminal prompts,
The Model's labels):

```
font-mono text-[11px] uppercase tracking-widest
```

Do not bring the mono form onto a marketing page.

## The h2 ramp

Every marketing heading, December 2026 (homepage, About, Building Together,
Events, `/tv`, `/fm`, `/sponsor`): **Semibold, tight, and a Geist Serif clause.**

```
text-balance font-sans leading-[0.95] font-semibold tracking-[-0.03em]
text-4xl md:text-5xl lg:text-6xl xl:text-7xl
```

```tsx
Make the Rooms <span className="font-serif font-normal text-white/70">Easier to Run</span>.
Where to Be <span className="font-serif font-normal text-gray-500">Next</span>.
```

- Title Case, and the closing period sits **outside** the span, in the sans.
- The clause is `text-white/50`–`/70` on dark, `text-gray-500`–`600` on light.
  Never `italic` and never a bold weight on the serif: it has one weight and no
  italic, so the browser fakes both (see Typefaces).
- It is a span inside the h2, never a separate element.
- Run the full four steps. Dropping `xl:text-7xl` renders a heading one size
  below its neighbours above 1280px, which is subtle enough to ship and obvious
  once seen. (A page's hero h1 may stop at `lg:text-6xl`.)

What this replaced: `font-black tracking-[-0.02em]` with the clause in
`font-light italic` sans. Black was there because all the contrast came from
weight (900 beside light italic). With the serif clause the contrast comes from
the change of face, and 900 beside it reads as two loud things at once. `/fm`
and `/sponsor` were still on the old pair until December 2026, because this file
still described it; that is how the drift happens. Keep `font-black` only for
marks and numbers that are not sentences: the hero's "builds" tiles, the About
timeline figures, rank numbers, the TV channel numbers, a packet's prices. The
conference pages keep their own headings; they follow their brands.

## Section padding

`py-16 md:py-24` is the marketing default (AboutDevsa adds `lg:py-28`; it is the
page's opening statement and earns it). On a conference page, its mono label to the h2 is `mt-5`.

## Cards

One shape, used by AudienceLanes, the `/events` portfolio and the homepage
conferences grid. Inventing a different geometry for a new section is what makes
it read as pasted in:

```
group block h-full overflow-hidden rounded-2xl border border-neutral-800
bg-neutral-900 transition-all duration-200
  hover:border-neutral-700 hover:bg-neutral-900/70

  ├ visual slot   aspect-16/10 w-full overflow-hidden   (photo, or a brand mark)
  └ content       flex flex-1 flex-col gap-4 p-6
                  body (flex-1) · meta · CTA with ArrowUpRight
```

Grid: `grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4` (or
`md:grid-cols-3` for three).

## Color contrast floors

WCAG AA: **4.5:1** for body and small text, **3:1** for large text (24px+, or
19px+ bold) and for graphical objects.

White-on-dark alpha minimums, measured — not guessed:

| ground | minimum alpha for 4.5:1 |
|---|---|
| `#0a0a0a` (section) | **0.46** |
| `#171717` (neutral-900 card) | **0.46** |

So `text-white/50` is the lowest safe step for anything readable, and
`text-white/45` fails at 4.48:1 on both grounds — close enough to look fine and
still be wrong.

`text-white/40` and below are **decoration only** — rules, dividers, inactive
marks. Never body copy, labels, metadata or captions.

There are still around 74 uses of `text-white/25` through `/45` across the app
predating this note. Not all are text; audit before changing one.

## Checking a color

Do not eyeball it. The relative-luminance formula, with white composited over
the ground at the alpha in question:

```python
def lum(h):
    h = h.lstrip('#'); r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)
```

## Typefaces

Geist Sans everywhere, Geist Mono for the mono idiom, both via `next/font`.

**Each Geist face has one job** (November 2026):

| face | class | job |
|---|---|---|
| Geist Sans | `font-sans` | DEVSA speaking: the site, headings, the interface |
| Geist Mono | `font-mono` | the events' brand grammar: Access Granted's prompts, The Model's THE, the mono eyebrows on `/events` |
| Geist Pixel | the `--font-geist-pixel-*` variables | screens: DEVSA TV's desk, FM moments |
| Geist Serif | `font-serif` | people speaking: quotes, thank-yous and credits, talk titles, the About story read at length, and the muted word of a homepage heading ("Where", "Serve") |

Geist Serif (`geist` 1.9.2, loaded from `geist/font/serif/variable`) has **one weight and no italic**: its only axis is stylistic. So never `italic` or `font-semibold`/`font-bold` on it; the browser would fake both. Set it upright, and inside serif prose give emphasis with full black ink (`text-gray-950`) rather than bold. Never on interface text, event posters or a conference's own wordmark.

**In pages**, Oswald is only Access Granted's wordmark — one `font-display`
class in the repo, on that one `h1`.

**In OG cards** it is the display face for the conference cards that set their
name as type, while DEVSA's own pages stay in Geist so they read as the site
rather than as an event. Two conference cards use their own wordmark instead:
PySanAntonio its Amador art, and The Model its Geist Mono THE with MODEL in a
lavender selection, on white (2026-11-01; it had been Oswald on lavender,
which is not how The Model writes its name anywhere else). Satori cannot use `next/font` — it needs the bytes — so those cards load
TTFs from `lib/og-fonts/` through `loadDisplayFonts()`, not the CSS variable.

Reach the faces through `font-sans` / `font-mono`, which resolve through
`--font-sans` / `--font-mono` to the `next/font` variables. Never write a literal
family name: `next/font` registers hashed names, so `"Geist Sans"` only matches
for a reader who has Geist installed as a system font. That bug shipped once.
