"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { countInWords } from "@/lib/count-words"
import { useGroupCount } from "@/lib/use-group-count"

/**
 * The homepage hero, rebuilt still (November 2026).
 *
 * It was busy: five columns of photographs scrolling in opposite directions,
 * tilted in 3D and running behind the copy, while the headline's last word
 * typed and deleted itself, over a paragraph in two weights, two buttons and a
 * "Next up" line. Two motions, photographs too dim to see and too busy to
 * ignore, and five things to read before the first button.
 *
 * Now the photographs and the copy hold still; only the word moves (below). Words on the left, on plain black; four photographs on the
 * right, black and white like the rest of the page, never under the copy.
 *
 * The one flourish is the headline's verb, "builds", spelled in terminal
 * windows: one small window per letter, each with its own ground, weight and
 * tilt, the last one a black terminal. The idea is from Vercel's
 * marketing-sites hero ("discover" in app windows); the parts are DEVSA's own,
 * the same ">_" windows the DEVSA TV desk's tree is built from, in the mark's
 * teal, pink and orange. "Builds" is where the old typed word always came to
 * rest, and the other three verbs (learns, connects, grows) stay in the
 * sentence screen readers and search get.
 *
 * "Next up" went: Coming Up, directly below, shows the next four events as
 * their posters. The second button became a text link, so the calendar is the
 * only button on the first screen: the calendar first (what is on), then
 * "Follow DEVSA" (the rest of the channel).
 *
 * Every photograph lives in one place on the page; these four are not used
 * anywhere else on it. Alt texts are the ones already confirmed for them.
 */

const PHOTOS: { src: string; alt: string; position?: string }[] = [
  // Intentional (Jesse, November 2026): Alekzander Brysch, president of RowdyHacks and VP of ACM-UTSA, on the SA
  // Startup + Tech Week stage. A student leader in the first frame. The alt text stays descriptive, as for every
  // photograph here: a role is not something a screen reader user can see in the frame.
  { src: "/hero/sastw-student-stage.webp", alt: "A speaker on the Startup + Tech Week stage, microphone in hand" },
  // The middle frame: DEVSA TV's first session at the TVSA studios (November 2026), the newest room DEVSA has.
  { src: "/tv/first-session/patrick-at-the-desk.webp", alt: "Patrick Robinson at the DEVSA TV desk in the TVSA studio", position: "58% center" },
  // The sticker-covered laptop at PySanAntonio 2026 (moved here from the "Build with DEVSA" card, November 2026).
  { src: "/hero/sastw-stickers.webp", alt: "An attendee at PySanAntonio working at a laptop covered in Python community stickers" },
  { src: "/hero/sastw-speaker-point.webp", alt: "A speaker gesturing to the room during a Startup + Tech Week session" },
]

/**
 * What each window does, after Vercel's "discover", where every letter is a small app with its own behaviour.
 * Here the behaviours are DEVSA's parts: a shimmer like a thinking model (u), a text field's caret (i), Geist
 * Pixel, the DEVSA TV and FM look (d), and the terminal's blinking cursor (s). All of it stops under
 * prefers-reduced-motion, which leaves the finished word.
 */
type Fx = "shimmer" | "caret" | "pixel" | "cursor"
type Tile = { ch: string; bg: string; fg: string; bar: [string, string, string]; font: string; tilt: number; lift: number; border?: string; fx?: Fx }

const DOTS_LIGHT: [string, string, string] = ["rgba(0,0,0,.28)", "rgba(0,0,0,.28)", "rgba(0,0,0,.28)"]
const DOTS_BRAND: [string, string, string] = ["#00b2a9", "#ef426f", "#ff8200"]

const WORD: Tile[] = [
  { ch: "b", bg: "#ffffff", fg: "#0a0a0a", bar: DOTS_LIGHT, font: "font-sans font-black", tilt: -4, lift: 0.04 },
  { ch: "u", bg: "#00b2a9", fg: "#0a0a0a", bar: DOTS_LIGHT, font: "font-mono font-semibold", tilt: 3, lift: -0.05, fx: "shimmer" },
  { ch: "i", bg: "#1c1c1c", fg: "#ffffff", bar: DOTS_BRAND, font: "font-sans font-semibold", tilt: -2, lift: 0.02, border: "rgba(255,255,255,.18)", fx: "caret" },
  { ch: "l", bg: "#ef426f", fg: "#ffffff", bar: DOTS_LIGHT, font: "font-sans font-black", tilt: 4, lift: -0.03 },
  // Geist Pixel on the d, not the l: a pixel l reads as a 1 ("bui1ds").
  { ch: "d", bg: "#ff8200", fg: "#0a0a0a", bar: DOTS_LIGHT, font: "", tilt: -3, lift: 0.05, fx: "pixel" },
  // The last window is a terminal: black, the brand dots, the letter in teal mono and a blinking cursor after it.
  // It was ">s" with a still pink block, the prompt itself, which read as a different word on the end.
  { ch: "s", bg: "#0a0a0a", fg: "#00b2a9", bar: DOTS_BRAND, font: "font-mono font-semibold", tilt: 2, lift: -0.02, border: "rgba(255,255,255,.18)", fx: "cursor" },
]

const TILE_CSS = `
  @keyframes devsa-tile-in {
    from { opacity: 0; transform: translateY(calc(var(--lift) - .45em)) rotate(calc(var(--tilt) * -2.5)) scale(.9) }
    to { opacity: 1; transform: translateY(var(--lift)) rotate(var(--tilt)) }
  }
  @keyframes devsa-shimmer { from { background-position: 120% 0 } to { background-position: -120% 0 } }
  @media (prefers-reduced-motion: no-preference) {
    .devsa-tile { animation: devsa-tile-in .5s cubic-bezier(.2,.9,.3,1.25) both; animation-delay: var(--delay) }
    .devsa-shimmer {
      background: linear-gradient(110deg, var(--fg) 38%, #ffffff 50%, var(--fg) 62%);
      background-size: 240% 100%;
      -webkit-background-clip: text; background-clip: text; color: transparent !important;
      animation: devsa-shimmer 1.8s linear infinite;
    }
    .devsa-cursor { animation: txlfCaret 1.1s step-end infinite }
  }
`

/** One letter, one window. */
function Window({ t, i }: { t: Tile; i: number }) {
  return (
    <span
      className="devsa-tile relative inline-flex h-[1.12em] min-w-[0.86em] select-none flex-col overflow-hidden rounded-[0.1em]"
      style={
        {
          background: t.bg,
          transform: `translateY(${t.lift}em) rotate(${t.tilt}deg)`,
          boxShadow: t.border ? `inset 0 0 0 1px ${t.border}, 0 0.06em 0.18em rgba(0,0,0,.45)` : "0 0.06em 0.18em rgba(0,0,0,.45)",
          "--tilt": `${t.tilt}deg`,
          "--lift": `${t.lift}em`,
          "--delay": `${0.15 + i * 0.07}s`,
          "--fg": t.fg,
        } as React.CSSProperties
      }
    >
      <span className="flex h-[0.17em] shrink-0 items-center gap-[0.045em] px-[0.08em]">
        {t.bar.map((c, k) => (
          <span key={k} className="h-[0.055em] w-[0.055em] rounded-full" style={{ background: c }} />
        ))}
      </span>
      <span
        className={`flex flex-1 items-center justify-center gap-[0.05em] px-[0.12em] pb-[0.04em] leading-none ${t.font}`}
        style={{ color: t.fg, fontSize: "0.82em", ...(t.fx === "pixel" ? { fontFamily: "var(--font-geist-pixel-square)" } : {}) }}
      >
        {/* A text field's caret, in front of the letter. */}
        {t.fx === "caret" && <span aria-hidden className="h-[0.7em] w-[0.05em] rounded-full bg-white/35" />}
        <span className={t.fx === "shimmer" ? "devsa-shimmer" : undefined}>{t.ch}</span>
        {/* The terminal's cursor, after the letter. */}
        {t.fx === "cursor" && <span aria-hidden className="devsa-cursor h-[0.62em] w-[0.3em] bg-[#00b2a9]" />}
      </span>
    </span>
  )
}

/** `groupCount` is the directory's, read on the server, so the HTML has it too; the hook keeps it live after that. */
export function HeroBridge({ groupCount: counted }: { groupCount: number }) {
  const groupCount = useGroupCount(counted)

  return (
    <section
      id="hero-bridge"
      className="relative w-full overflow-hidden bg-neutral-950"
      data-bg-type="dark"
    >
      <style>{TILE_CSS}</style>
      <div className="page-shell grid items-center gap-10 pb-16 pt-24 md:pt-28 lg:min-h-svh lg:grid-cols-[1fr_1fr] lg:gap-12 lg:py-24">
        {/* Words. */}
        <div className="order-1 lg:order-1">
          {/* Sized to the screen below lg so "Where San Antonio" holds one line: it is about 9 times its font
              size wide, and the column is the screen less 3rem. */}
          <h1 className="font-sans font-semibold leading-[1.08] tracking-[-0.03em] text-white text-[min(calc((100vw-3rem)/9.4),3.5rem)] lg:text-7xl xl:text-[5.25rem]">
            <span className="sr-only">Where San Antonio learns, builds, connects and grows.</span>
            <span aria-hidden>
              <span className="block whitespace-nowrap">
                {/* TEST (November 2026): the muted word in Geist Serif, upright as Vercel sets it (the face has no italic). */}
                <span className="font-serif font-normal text-white/65">Where</span> San&nbsp;Antonio
              </span>
              <span className="mt-[0.14em] flex items-end gap-[0.07em]">
                {WORD.map((t, i) => (
                  <Window key={t.ch} t={t} i={i} />
                ))}
              </span>
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-pretty text-lg leading-relaxed text-white/70 md:text-xl">
            {/* It completes the headline (where San Antonio builds: thirty groups, one channel) and ends on the
                brand guide's own line. It was "DEVSA puts San Antonio's tech builders, organizers and partners in
                the same room", abstract, and "tech builders" where the audience is learners and builders. */}
            {/* The why first (November 2026): the problem, stated plainly and never softened ("lacks anything that
                connects them" is DEVSA's own claim, from /about), then the answer. */}
            San&nbsp;Antonio never lacked builders. It lacked anything connecting them. Now{" "}
            {countInWords(groupCount).toLowerCase()} groups share one channel. Find the room for what you&apos;re into.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href="/events"
              className="group inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
            >
              Community Calendar
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            {/* The second action is the channel itself: follow DEVSA, which lands on Stay Connected (add the
                calendar, follow the socials). It was "Partners & Communities", which repeated the navbar's
                Building Together beside it. */}
            <a
              href="#stay-connected"
              className="text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
            >
              Follow DEVSA
            </a>
          </div>
        </div>

        {/* The hero fills the screen from lg; it was capped at 92% and 54rem, which left a band of the next
            section under it on a large monitor. The collage grows with the window's height, to 42rem, so a tall
            screen goes to the photographs rather than to empty margins.
            Photographs: four frames, still, black and white. Three on phones and tablets (the fourth
            frame waits for lg), four from lg in two staggered columns. */}
        {/* Four frames: a strip on phones, two staggered columns from lg (the right column sits lower). */}
        <div className="order-2 grid grid-cols-3 gap-2 sm:gap-3 lg:order-2 lg:ml-auto lg:w-full lg:max-w-[min(42rem,max(30rem,calc((100svh-268px)/1.25)))] lg:grid-cols-2 lg:gap-5">
          {PHOTOS.map((p, i) => (
            <div
              key={p.src}
              className={`relative aspect-3/4 overflow-hidden rounded-xl bg-neutral-900 lg:aspect-4/5 lg:rounded-2xl ${i % 2 === 1 ? "lg:translate-y-12" : ""} ${i === 3 ? "hidden lg:block" : ""}`}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                priority={i === 0}
                sizes="(max-width: 1024px) 33vw, 21rem"
                className="object-cover grayscale"
                style={p.position ? { objectPosition: p.position } : undefined}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
