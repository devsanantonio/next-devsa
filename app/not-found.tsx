import Image from "next/image"
import Link from "next/link"
import { headers } from "next/headers"
import { ArrowUpRight } from "lucide-react"
import { isProbe, notFoundIndex, suggest, type NotFoundIndex } from "@/lib/not-found"

/**
 * The 404 (December 2026): "No signal." DEVSA's identity line is one channel, so a page that isn't there is a
 * channel with nothing on it. Built as /tv's hero is (components/tv/tv-crt-hero.tsx): a screen in a dark bezel with
 * the CRT's scanlines and vignette, the >TV clapper as the channel bug, and on the screen a test pattern in DEVSA's
 * colours with an on-screen slate carrying the words.
 *
 * Three directions came before it on the same day (a room photo with the next events, then a wall of DEVSA and
 * community stickers, peelable for an hour); Jesse picked this from a list of seven.
 *
 * What the slate says, in order: NO SIGNAL (Geist Pixel, the face DEVSA gives to screens); the heading; the path
 * that didn't resolve; when the path is close to something real, what it probably was (lib/not-found-suggest.ts:
 * an event under an old or mistyped address, a group, a partner, one of the site's pages); then the calendar
 * first, as everywhere, and DEVSA TV second. "CH 404" in the corner is the set's own channel display, and the
 * DEVSA agent, in its 8-bit form, waves from the bottom of the screen (Jesse asked for the agent, 2026-12-06).
 *
 * The path is read on the server from `x-pathname` (proxy.ts forwards it), so the page says it without JavaScript.
 * A scanner's probe (/wp-login.php, /.env) gets the page without a Firestore read; each real miss is logged as one
 * JSON line, {"event":"404",...}, with its referrer, for finding broken inbound links in the Vercel runtime logs.
 *
 * Motion: one faint band rolls down the screen three times, as a CRT's refresh does, then the set is still; only
 * without reduced motion.
 * Status: /events/<unknown> and /buildingtogether/<unknown> still answer 200 (CLAUDE.md has why); every other
 * miss is a true 404.
 */

/**
 * The test pattern, after the broadcast colour bars, in DEVSA's palette and nothing else: seven bars (greys, the
 * three tab colours and white), a thin reversed strip under them, and the grey blocks along the bottom that a set
 * is tuned against. (A first cut had a navy and a purple there, after the broadcast original; neither is DEVSA's.)
 */
const BARS = ["#bdbdbd", "#ff8200", "#00b2a9", "#ededed", "#ef426f", "#7a7a7a", "#262626"]
const STRIP = ["#262626", "#0b0b0b", "#ef426f", "#0b0b0b", "#00b2a9", "#0b0b0b", "#bdbdbd"]
const BLOCKS = [
  ["#2a2a2a", 1.25], ["#f5f5f5", 1.25], ["#3a3a3a", 1.25], ["#0b0b0b", 1.25], ["#050505", 0.42], ["#0b0b0b", 0.42], ["#161616", 0.41], ["#0b0b0b", 1],
] as const

/** A path that may wrap after its slashes and dashes, so a long one breaks between words rather than inside them. */
function breakable(path: string) {
  return path.split(/(?<=[/-])/).map((part, i) => (
    <span key={i}>
      {part}
      <wbr />
    </span>
  ))
}

export default async function NotFound() {
  const h = await headers()
  const pathname = h.get("x-pathname") || ""
  const probe = isProbe(pathname)

  let index: NotFoundIndex | null = null
  if (!probe) {
    index = await notFoundIndex().catch(() => null)
    console.info(JSON.stringify({ event: "404", path: pathname, referer: h.get("referer") || null }))
  }
  const guesses = probe ? [] : suggest(pathname, index)

  return (
    <main className="bg-[#0e0e0e]" data-bg-type="dark">
      {/* the bezel: the window less the navbar, as on /tv */}
      <div className="flex min-h-svh flex-col px-3 pb-3 pt-[calc(3rem+0.75rem)] md:px-5 md:pb-5 md:pt-[calc(3rem+1.25rem)]">
        <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-[22px] bg-black shadow-[0_0_0_1px_rgba(255,255,255,.06),0_30px_90px_-20px_rgba(0,0,0,.9)] md:rounded-[32px]">
          {/* the test pattern */}
          <div aria-hidden className="absolute inset-0 flex flex-col saturate-[.9]">
            <div className="flex flex-[67]">{BARS.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div>
            <div className="flex flex-[8]">{STRIP.map((c, i) => <span key={i} className="flex-1" style={{ background: c }} />)}</div>
            <div className="flex flex-[25]">{BLOCKS.map(([c, w], i) => <span key={i} style={{ background: c, flex: w }} />)}</div>
          </div>

          {/* the CRT, as on /tv: scanlines, then a vignette and the glass's inner shadow */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(to bottom, rgba(0,0,0,.22) 0 1px, transparent 1px 3px)" }} />
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,.6) 100%)", boxShadow: "inset 0 0 120px rgba(0,0,0,.6)" }} />
          {/* the refresh: one faint band rolling down three times, then still; motion-safe only */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-32 bg-linear-to-b from-transparent via-white/[.07] to-transparent motion-safe:block motion-safe:animate-[crt-roll_7s_linear_3_both]" />
          <style>{`@keyframes crt-roll { from { transform: translateY(-8rem) } to { transform: translateY(100svh) } }`}</style>

          {/* the set's own display, top left, and the channel bug opposite, as on /tv */}
          <p aria-hidden className="absolute left-5 top-4 font-geist-pixel-square text-2xl text-white [text-shadow:0_0_6px_rgba(255,255,255,.5),0_2px_0_rgba(0,0,0,.6)] md:left-8 md:top-6 md:text-4xl">
            CH 404
          </p>
          <div aria-hidden className="pointer-events-none absolute right-4 top-4 w-12 drop-shadow-[0_4px_10px_rgba(0,0,0,.6)] md:right-7 md:top-6 md:w-20">
            <Image src="/follow/og-tv.png" alt="" width={276} height={336} className="h-auto w-full [image-rendering:pixelated]" />
          </div>

          {/* the DEVSA agent, the 8-bit one (~/Downloads/devsa-agent-sprite.png, cut from its black ground), on the
              set at the bottom left, waving: someone is home on this channel even when nothing is on it. Behind the
              slate, so on a narrow screen it never covers a word. */}
          <Image
            src="/404/devsa-agent.webp"
            alt=""
            aria-hidden
            width={360}
            height={424}
            priority
            className="pointer-events-none absolute bottom-0 left-3 w-24 [image-rendering:pixelated] drop-shadow-[0_8px_16px_rgba(0,0,0,.6)] md:left-[5%] md:w-[clamp(130px,15vw,230px)]"
          />

          {/* the slate */}
          <div className="relative mx-auto my-20 w-[86%] max-w-xl border border-white/10 bg-black/85 px-5 py-7 text-center shadow-[0_20px_60px_-10px_rgba(0,0,0,.8)] backdrop-blur-sm md:px-12 md:py-12">
            <p aria-hidden className="font-geist-pixel-square text-4xl leading-none text-white [text-shadow:0_0_10px_rgba(255,255,255,.35)] md:text-7xl">
              NO SIGNAL
            </p>
            <h1 className="mt-5 text-balance font-sans text-[1.7rem] font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl">
              Nothing&apos;s on this <span className="font-serif font-normal text-white/70">channel</span>.<span className="sr-only"> Error 404.</span>
            </h1>
            <p className="mt-4 text-pretty text-[15px] leading-relaxed text-white/80 md:mt-5 md:text-lg">
              There&apos;s no page at{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-white [overflow-wrap:anywhere]">{breakable(pathname || "this address")}</code>.
              {guesses.length === 0 && " Everything that's on is on the calendar."}
            </p>
            {guesses.length > 0 && (
              <p className="mt-4 text-pretty text-base leading-relaxed text-white md:text-lg">
                Did you mean{" "}
                {guesses.map((g, i) => (
                  <span key={g.href}>
                    {i > 0 && " or "}
                    <Link href={g.href} className="font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white">
                      {g.label}
                    </Link>
                    {g.detail && <span className="text-white/60"> · {g.detail}</span>}
                  </span>
                ))}
                ?
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:mt-8">
              <Link
                href="/events"
                className="group inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
              >
                Community Calendar
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link href="/tv" className="text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                Watch DEVSA TV
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
