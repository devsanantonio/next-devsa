import { MODEL_LAVENDER } from "@/data/the-model/2026"

/**
 * The Model hero's ground (December 2026): the pixel Claude Code mascot, in The Model's lavender, in place of
 * the room photo, which now lives only in the gallery further down (TheModelRoom). The same glyph and colour
 * as the mascots on The Model's own site (next-sasw, components/site/model-mascots.tsx), where they walk out of
 * the wordmark.
 *
 * CSS only, so the server-rendered hero stays free of client JavaScript. Each one glides a slow loop through the field
 * (no bob: a bounce looked like dancing to music the page doesn't have), at its own pace and from its own point on the route, so they never move in step. Under reduced motion they stand
 * still (the keyframes are inside a no-preference media query in globals.css). Decorative: aria-hidden.
 */
const PATH =
  "M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z"

function Glyph({ size, flip }: { size: number; flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" shapeRendering="crispEdges" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path fillRule="evenodd" clipRule="evenodd" d={PATH} />
    </svg>
  )
}

// left / bottom: where the mascot's center sits, as % of the field (so the crowd centers on the field whatever
// its height); size in px; dx / dy how far it roams, in px (negative heads left or down first); dur its loop
// in s; delay negative so each starts mid-route.
type M = { left: number; bottom: number; size: number; dx: number; dy: number; dur: number; delay: number; opacity: number; flip?: boolean }

/** Desktop: one large mascot at the field's center, level with the copy, a crowd roaming around it. */
const DESKTOP: M[] = [
  { left: 50, bottom: 50, size: 260, dx: 90, dy: 40, dur: 16, delay: 0, opacity: 1 },
  { left: 24, bottom: 80, size: 72, dx: 200, dy: 60, dur: 19, delay: -5, opacity: 0.55 },
  { left: 82, bottom: 80, size: 96, dx: -180, dy: -50, dur: 17, delay: -9, opacity: 0.7, flip: true },
  { left: 30, bottom: 20, size: 56, dx: 240, dy: 50, dur: 22, delay: -3, opacity: 0.45 },
  { left: 84, bottom: 24, size: 120, dx: -150, dy: 60, dur: 15, delay: -7, opacity: 0.85, flip: true },
  { left: 60, bottom: 90, size: 44, dx: 160, dy: -40, dur: 20, delay: -12, opacity: 0.4 },
  { left: 14, bottom: 50, size: 40, dx: 90, dy: 100, dur: 18, delay: -2, opacity: 0.35 },
  { left: 94, bottom: 54, size: 52, dx: -220, dy: -60, dur: 24, delay: -6, opacity: 0.5, flip: true },
]

/** Phone: a short row under the copy, roaming within it. */
const PHONE: M[] = [
  { left: 18, bottom: 45, size: 88, dx: 60, dy: 12, dur: 14, delay: 0, opacity: 1 },
  { left: 42, bottom: 65, size: 48, dx: 90, dy: 20, dur: 17, delay: -4, opacity: 0.6 },
  { left: 66, bottom: 40, size: 64, dx: -80, dy: 16, dur: 15, delay: -8, opacity: 0.8, flip: true },
  { left: 84, bottom: 72, size: 36, dx: -100, dy: -14, dur: 19, delay: -6, opacity: 0.45, flip: true },
]

function Crowd({ mascots }: { mascots: M[] }) {
  return (
    <>
      {mascots.map((m, i) => (
        <span
          key={i}
          className="model-mascot absolute"
          style={
            {
              left: `${m.left}%`,
              bottom: `${m.bottom}%`,
              opacity: m.opacity,
              "--dx": `${m.dx}px`,
              "--dy": `${m.dy}px`,
              "--dur": `${m.dur}s`,
              "--delay": `${m.delay}s`,
              translate: "-50% 50%",
            } as React.CSSProperties
          }
        >
          <Glyph size={m.size} flip={m.flip} />
        </span>
      ))}
    </>
  )
}

/** The right-hand field behind the hero on md and up. */
export function ClaudeMascotField() {
  return (
    // Inside the page's measure (.page-shell), not the full bleed, so on a wide monitor the crowd stays beside
    // the copy and ends where the content ends instead of drifting to the screen's edge.
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden md:block" style={{ color: MODEL_LAVENDER }}>
      <div className="page-shell relative h-full">
        <div className="absolute inset-y-0 right-[var(--page-gutter)] w-[50%]">
          <Crowd mascots={DESKTOP} />
        </div>
      </div>
    </div>
  )
}

/** The row under the copy on phones. */
export function ClaudeMascotRow() {
  return (
    <div aria-hidden className="pointer-events-none relative h-44 w-full overflow-hidden md:hidden" style={{ color: MODEL_LAVENDER }}>
      <Crowd mascots={PHONE} />
    </div>
  )
}
