import Image from "next/image"
import { EpisodeLoop } from "@/components/tv/episode-loop"
import { TV_CHANNELS, TV_SLOTS, TV_YOUTUBE, tvDateShort, tvEpisodes, tvWatchUrl } from "@/lib/devsa-tv"

/**
 * /tv's hero (2026-12-03; tried at /tv/preview first): the hero as a television. The window is the set: a dark bezel
 * around a screen playing the episode on air, with the soft scanlines and vignette of a CRT, and every word on it set as
 * broadcast graphics, real text a search engine and a screen reader read like any other: the channel bug and
 * "On air" in the top corners, the page's title as a lower third, and a schedule bar along the bottom edge.
 *
 * The hooks. DEVSA's own line is "one channel": thirty groups, one calendar, one place to look. DEVSA TV takes that
 * channel to cable, so the bar leads with "One channel. Now on cable, twice a week on TVSA." The lower third says what
 * this is for someone who has never heard of DEVSA: its first TV show, a community event made for TV.
 *
 * Restraint on the CRT: scanlines and a vignette only, under the text so the words stay crisp. No curvature
 * warp, no flicker, no color fringing (busy, and Jesse has turned busy down before). The picture keeps its
 * pause button, and reduced motion shows the poster.
 *
 * On a phone the screen is a 16:9 television at the top and the graphics sit under it as ordinary blocks: a
 * tall screen would crop the picture to the hosts' shoulders.
 */

/** YouTube's play button, in its own red with the white triangle. */
function YouTubeIcon({ className = "h-4 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path fill="#ffffff" d="M9.545 15.568V8.432L15.818 12z" />
      <path
        fill="#ff0000"
        d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
      />
    </svg>
  )
}

const SCREEN_RADIUS = "rounded-[22px] md:rounded-[32px]"

export function TvCrtHero() {
  const { onAir, watchable } = tvEpisodes()
  const canWatch = onAir && watchable(onAir)
  return (
    <section className="bg-[#0e0e0e]" data-bg-type="dark">
      {/* The bezel: the window less the navbar, from md. */}
      <div className="flex flex-col px-3 pb-3 pt-[calc(3rem+0.75rem)] md:h-svh md:min-h-[38rem] md:px-5 md:pb-5 md:pt-[calc(3rem+1.25rem)]">
        <div className="relative md:flex-1">
          {/* The screen. */}
          <div
            className={`relative aspect-video overflow-hidden bg-black shadow-[0_0_0_1px_rgba(255,255,255,.06),0_30px_90px_-20px_rgba(0,0,0,.9)] md:absolute md:inset-0 md:aspect-auto ${SCREEN_RADIUS}`}
          >
            {onAir?.loop ? (
              <EpisodeLoop
                src={onAir.loop.src}
                poster={onAir.loop.poster}
                label={`Scenes from DEVSA TV episode ${Number(onAir.n)}: the hosts at the desk, the community spotlight and the featured talk`}
                position="object-[50%_8%]"
              />
            ) : null}
            {/* The CRT: scanlines, then a vignette and the glass's inner shadow. Under every word. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ backgroundImage: "repeating-linear-gradient(to bottom, rgba(0,0,0,.22) 0 1px, transparent 1px 3px)" }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)",
                boxShadow: "inset 0 0 120px rgba(0,0,0,.55)",
              }}
            />

            {/* Top corners: "On air" beside the pause button, the channel bug opposite. */}
            <p className="absolute left-14 top-3.5 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm md:left-16 md:top-4">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[#ff3b30]" />
              On air
            </p>
            <div className="pointer-events-none absolute right-3 top-3 w-12 drop-shadow-[0_4px_10px_rgba(0,0,0,.6)] md:right-6 md:top-5 md:w-20">
              <Image src="/follow/og-tv.png" alt="" width={276} height={336} className="h-auto w-full [image-rendering:pixelated]" />
            </div>
          </div>

          {/* The graphics: over the bottom of the screen from md, under it on a phone. */}
          <div className={`relative md:absolute md:inset-x-0 md:bottom-0 md:overflow-hidden md:rounded-b-[32px]`}>
            {/* The lower third: the page's title, as a broadcast captions its show. */}
            <div className="px-3 pb-6 pt-6 md:bg-linear-to-t md:from-black/85 md:via-black/50 md:to-transparent md:px-10 md:pb-6 md:pt-24">
              <h1 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-6xl xl:text-7xl">
                Watch San Antonio <span className="font-serif font-normal text-white/70">build</span>.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg">
                {/* The hook (Jesse, 2026-12-03): what the show does, in two beats a newcomer can picture, then what's on. */}
                <strong className="font-semibold text-white">DEVSA TV puts San Antonio&apos;s tech community on TV.</strong>{" "}
                Each episode, a local group takes the spotlight and one of the city&apos;s builders takes the mic.
                {onAir && (
                  <span className="text-white/60">
                    {" "}
                    On air now: {onAir.spotlight.what} and {onAir.talk.who}.
                  </span>
                )}
              </p>
            </div>

            {/* The schedule bar, along the bottom edge as a TV guide: the hook, the two slots, the three cable
                providers, then YouTube. Still, not a ticker: it has to be read.

                One line from lg (Jesse, 2026-12-03): every item is unbroken, and the type and gaps step down at
                smaller laptop widths so the four fit, and the hook shortens (see it below). On
                a phone and a tablet the items stack. */}
            <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-neutral-900 px-5 py-5 md:rounded-none md:border-0 md:border-t md:bg-black/75 md:px-8 md:py-4 md:backdrop-blur-md lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:whitespace-nowrap xl:gap-8 xl:px-10">
              <p className="text-base font-semibold text-white lg:shrink-0 lg:text-sm xl:text-base 2xl:text-lg">
                {/* TVSA by name and logo, the credit DEVSA agreed with TVSA ("airing on TVSA"), and what a viewer
                    looks for in a guide. It also keeps "One channel" from reading as a TV channel number. */}
                {/* The hook shortens as the line runs out of room, so the bar stays one line from lg:
                    "One channel. Now on cable, twice a week on TVSA." from 1400px, without "One channel." from xl,
                    and "Twice a week on TVSA." at lg. */}
                <span className="lg:max-[1399px]:hidden">One channel. </span>
                <span className="font-serif font-normal text-white/70">
                  {/* one phrase, its first letter a capital at lg: as two spans, readers of the HTML got it twice */}
                  <span className="lg:max-xl:hidden">Now on cable, </span>
                  <span className="lg:max-xl:inline-block lg:max-xl:first-letter:uppercase">twice a week on</span>
                </span>{" "}
                <span className="whitespace-nowrap">
                  <Image src="/tv/tvsa.png" alt="TVSA" width={858} height={292} className="inline-block h-[0.8em] w-auto translate-y-[0.06em] align-baseline" />
                  .
                </span>
              </p>
              <p className="font-mono text-lg text-white lg:shrink-0 lg:text-sm xl:text-base 2xl:text-xl">
                {TV_SLOTS.map((slot, i) => (
                  <span key={slot.day} className="whitespace-nowrap">
                    {i > 0 && <span className="px-2 text-[#ef426f]">·</span>}
                    {slot.day.slice(0, 3).toUpperCase()} {slot.time}
                  </span>
                ))}
                <span className="ml-2 text-xs text-white/55 2xl:text-sm">CT</span>
              </p>
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 lg:shrink-0 lg:flex-nowrap lg:gap-x-4 xl:gap-x-5" aria-label="On TVSA, Central time">
                {TV_CHANNELS.map((c) => (
                  <li key={c.provider} className="flex items-center gap-2">
                    <Image src={c.logo} alt={c.provider} width={c.w} height={c.h} className="w-auto object-contain" style={{ height: Math.round(c.h * 0.55) }} />
                    <span className="font-semibold tabular-nums text-white lg:text-sm xl:text-base">
                      <span className="sr-only">channel </span>
                      {c.number}
                    </span>
                  </li>
                ))}
              </ul>
              {/* The bar's last stop and the hero's only link out: YouTube. Once the episode is on YouTube it
                  watches it. (There was a "Subscribe on YouTube" button under the hook too; it repeated this and
                  took up the hero, so it went, 2026-12-03.) */}
              <a
                href={onAir?.youtubeId ? tvWatchUrl(onAir.youtubeId) : TV_YOUTUBE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-base font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white lg:shrink-0 lg:text-sm xl:text-base 2xl:text-lg"
              >
                <YouTubeIcon />
                {canWatch
                  ? `Watch Episode ${Number(onAir.n)} on YouTube`
                  : onAir?.onYoutube
                    ? `On YouTube ${tvDateShort(onAir.onYoutube)}`
                    : "Anytime on YouTube"}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
