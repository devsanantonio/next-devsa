import type { Metadata } from "next"
import { ArrowUpRight } from "lucide-react"
import { FmLink } from "@/components/fm/fm-link"
import { FmHero } from "@/components/fm/fm-hero"
import { jsonLdScript } from "@/lib/json-ld"
import { PixelRadio } from "@/components/fm/pixel-radio"
import { GitHubIcon, YouTubeIcon } from "@/components/icons/social-icons"
import { FM_EDITIONS, featuredEdition, editionScene, fmWatchUrl, fmLength, fmIsoDuration, fmPremiereDate } from "@/lib/devsa-fm"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

const TITLE = "DEVSA FM — Music for Whatever You're Building"
// Under ~155 characters, so search results show all of it.
const DESCRIPTION =
  "DEVSA FM: music to focus, study and build to, over an animated San Antonio. Each edition runs about two and a half hours on YouTube."

// What search shows (January 2027): what it is, in the words people type, since a search for "DEVSA FM San Antonio" found
// the city's radio stations. The hook stays on the page and the share card. Absolute, so the layout's template doesn't add
// DEVSA a second time.
const SEARCH_TITLE = "DEVSA FM: Focus Music Over an Animated San Antonio"
const SEARCH_DESCRIPTION =
  "Two and a half hours of music to focus, study and build to, over an animated San Antonio. Pick an edition and press play on YouTube. Made by DEVSA."

export const metadata: Metadata = {
  title: { absolute: SEARCH_TITLE },
  description: SEARCH_DESCRIPTION,
  keywords: ["DEVSA FM", "focus music", "study music", "music to build to", "music to work to", "animated San Antonio", "San Antonio River Walk animation", "Casa Rosa", "Tejano lofi", "San Antonio YouTube", "DEVSA"],
  alternates: { canonical: "/fm" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${siteUrl}/fm`,
    siteName: "DEVSA",
    type: "website",
    images: [
      {
        url: `${siteUrl}/api/og/fm`,
        width: 1200,
        height: 630,
        alt: "The DEVSA FM radio sticker, notes rising off its antenna, beside the DEVSA mark, under the headline: Music for whatever you're building",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [`${siteUrl}/api/og/fm`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

/**
 * DEVSA FM, on the site (rebuilt from scratch, December 2026). Three sections, one dark register:
 *
 *   the hero      a scene as the background (the River Walk, as the leading edition has it), the title and hook, the
 *                 edition to play now as a player-shaped control, and the
 *                 radio, small, as the sound button (components/fm/fm-hero.tsx, components/fm/pixel-radio.tsx)
 *   the editions  every edition, newest first, left and right like the hero: thumbnail, name, length, the scenes
 *                 it plays, its music, a YouTube button (lib/devsa-fm.ts)
 *   the build     left and right too: the pitch, the repo and its guide, the places waiting to be drawn (a numbered
 *                 list like the editions' scenes), and the starter's render loop as the proof that a scene is one
 *                 small HTML file
 *
 * The title is the hook, "Music for whatever you're building", the same words as the editions' YouTube titles (December
 * 31, 2026). It was "Lofi beats, ASCII streets", which named the first two editions' sound and look; the third has
 * neither, and every edition from here on has its own, so the page describes the show and each edition itself. (The name above it, "DEVSA FM.",
 * was tried and taken out.) The hook names DEVSA FM and says what it is, who it's for and how long an edition runs. A seasonal line in
 * the hook ("Through December: the Christmas tree…") was tried and taken out: it captioned the picture beside it.
 * An earlier "Tejano lofi, in ASCII" put the sound and the picture in one phrase and said neither. The radio was
 * tried as the hero's centrepiece and works better small; the scene carries the hero.
 *
 * DEVSA FM is not always on: each edition premieres live once, runs about two and a half hours, and stays up to
 * play anytime. So nothing here says "livestream" or links to youtube.com/@devsatx/live; every link names an
 * edition. The leading edition's music is credited beside the radio.
 *
 * Vercel Analytics: fm_youtube (edition, and from hero or editions), fm_sound (on), fm_build (from hero or
 * build), fm_issue (issue).
 */

const REPO = "https://github.com/devsanantonio/devsa-fm"
const YOUTUBE = "https://www.youtube.com/@devsatx"

/**
 * The places waiting to be drawn: the repo's "good first scene" issues, by number. When one is built or closed,
 * take it out here (and add a new one when an issue is opened).
 */
const PLACES: [number, string][] = [
  [1, "La Villita"],
  [2, "Hemisfair and the Tower"],
  [3, "A bus stop in the rain"],
  [4, "San Pedro Creek"],
  [5, "The Japanese Tea Garden"],
  [6, "A mission under the stars"],
]

/**
 * The starter scene's render loop, abridged from devsa-fm's scene/starter.html (same names, same order). Each
 * line is [code, comment]; keep it in step with the starter if that changes.
 */
const CODE: [string, string?][] = [
  ["function paint(t) {", "1. the place, in grays"],
  ["  g.fillStyle = fm.gray(.02)", "the night"],
  ["  g.fillRect(0, 0, W, H)"],
  ["  g.fillStyle = fm.gray(.12)", "downtown, dim"],
  ["  g.fillRect(380, 400, 160, 420)"],
  ["}"],
  [""],
  ["function render(t) {"],
  ["  paint(t)"],
  ["  fm.ascii(\"#0c0c0c\")", "2. every gray, a character"],
  ["  stringLights(t); agent(t)", "3. color where there's light"],
  ["  footer(t)"],
  ["}"],
  ["fm.start(render)"],
]


/**
 * The editions as plain text with their YouTube links, for readers that don't run JavaScript or read only text: on the page
 * the links are buttons and thumbnails, so an assistant got the scenes and no way to play them. Browsers never show it.
 * One string, for the reason in app/page.tsx.
 */
function plainEditions() {
  const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  return `<section><h2>Watch DEVSA FM on YouTube</h2><ul>${FM_EDITIONS.map(
    (e) => `<li><a href="${esc(fmWatchUrl(e))}">${esc(e.name)}</a> (${fmLength(e)}, premiered ${fmPremiereDate(e)}): ${esc(e.summary)} ${esc(e.music.credit)}.</li>`
  ).join("")}</ul></section>`
}

export default function FmPage() {
  const now = featuredEdition()
  const scene = editionScene(now)
  return (
    <>
      {/* What the page is, for search and for assistants: DEVSA FM, its editions on YouTube, and the open-source
          repo the scenes live in. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: TITLE,
            url: `${siteUrl}/fm`,
            description: DESCRIPTION,
            isPartOf: { "@type": "WebSite", name: "DEVSA", url: siteUrl },
            about: {
              "@type": "CreativeWork",
              name: "DEVSA FM",
              description:
                "Music over an animated San Antonio, for the city's learners and builders. Each edition has its own songs and its own look, premieres on YouTube and stays up to play anytime.",
              creator: { "@type": "Organization", name: "DEVSA", url: siteUrl },
              inLanguage: "en-US",
              sameAs: [YOUTUBE, REPO],
            },
            video: [
              ...FM_EDITIONS.map((e) => ({
                "@type": "VideoObject",
                name: `DEVSA FM · ${e.name}`,
                description: e.summary,
                thumbnailUrl: `${siteUrl}${e.thumbnail}`,
                uploadDate: e.premiered,
                duration: fmIsoDuration(e),
                embedUrl: `https://www.youtube.com/embed/${e.youtubeId}`,
                url: fmWatchUrl(e),
                creator: { "@type": "Organization", name: "DEVSA", url: siteUrl },
              })),
            ],
            mentions: {
              "@type": "SoftwareSourceCode",
              name: "devsa-fm",
              codeRepository: REPO,
              programmingLanguage: "JavaScript",
              license: "https://opensource.org/licenses/MIT",
            },
          }),
        }}
      />
      <main className="min-h-screen bg-[#0a0a0a] text-white">
        <FmHero edition={now} scene={scene}>
          <h1 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl xl:text-7xl">
            Music for Whatever{" "}
            <span className="font-serif font-normal text-white/70">You&apos;re Building</span>.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-white/75">
            DEVSA FM pairs music with an animated San Antonio, for the city&apos;s learners and builders. Each edition has
            its own songs and its own look, and runs about two and a half hours on YouTube.
          </p>
        </FmHero>

        {/* The editions, newest first (lib/devsa-fm.ts), rebuilt to match the hero: no eyebrow, the hero's title
            rhythm, and each edition left and right like the hero, its YouTube thumbnail beside its name, when it
            premiered and how long it runs, the scenes it plays in order (from its YouTube description), its music
            and the hero's white YouTube button. It was a heading over two cards. */}
        <section id="editions" className="scroll-mt-24 border-t border-neutral-900 py-16 md:py-24" data-bg-type="dark">
          <div className="page-shell">
            <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl xl:text-7xl">
              Pick an Edition,{" "}
              <span className="font-serif font-normal text-white/70">Press Play</span>.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              Each one premiered live once and stays up on YouTube: about two and a half hours, every scene set to its own song.
            </p>

            <ol className="mt-12 divide-y divide-neutral-900 border-y border-neutral-900 md:mt-16">
              {FM_EDITIONS.map((e) => (
                <li key={e.key} className="grid items-center gap-8 py-10 md:py-12 lg:grid-cols-2 lg:gap-12">
                  <FmLink
                    event="fm_youtube"
                    props={{ edition: e.key, from: "editions" }}
                    href={fmWatchUrl(e)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Watch ${e.name} on YouTube`}
                    className="group block overflow-hidden rounded-2xl border border-white/10"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={e.thumbnail}
                      alt=""
                      width={1280}
                      height={720}
                      loading="lazy"
                      className="aspect-video h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </FmLink>

                  <div className="max-w-xl">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-white/60">
                      Premiered {fmPremiereDate(e)} · {fmLength(e)}
                    </p>
                    <h3 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-white md:text-4xl">{e.name}</h3>
                    <ol className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 text-[15px] text-white/75 sm:grid-cols-2">
                      {e.places.map((place, n) => (
                        <li key={place} className="flex gap-3">
                          <span className="w-5 shrink-0 font-mono text-[11px] leading-6 text-white/50">{String(n + 1).padStart(2, "0")}</span>
                          <span className="leading-6">{place}</span>
                        </li>
                      ))}
                    </ol>
                    <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                      <FmLink
                        event="fm_youtube"
                        props={{ edition: e.key, from: "editions" }}
                        href={fmWatchUrl(e)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-5 text-sm font-medium text-gray-900 transition-colors duration-200 hover:bg-gray-100"
                      >
                        <YouTubeIcon className="h-4 w-4 shrink-0 text-[#ff0033]" /> Watch on YouTube
                      </FmLink>
                      <p className="font-mono text-[11px] uppercase tracking-widest text-white/60">
                        <span className="text-[#ff8200]">♪</span> {e.music.credit}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* The build, to match the hero and the editions: no eyebrow, the same title rhythm, left and right. Three
            things: the pitch (the places waiting to be drawn folded into it as one linked sentence), two buttons (the
            repo, the contributing guide), and on the right the starter's render loop, the proof that a scene is one
            small HTML file. The radio sits above the title, as on the hero and the thumbnails. A numbered list of the
            places, and the radio perched on the code card, made it too busy. Title: "Your street, in ASCII.": the
            repo holds the ASCII scenes of the first two editions, not every edition's, so this section says so. */}
        <section id="build" className="scroll-mt-24 border-t border-neutral-900 py-16 md:py-24" data-bg-type="dark">
          <div className="page-shell grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-12">
            <div className="max-w-xl">
              {/* the >FM radio in its pixel form, as on the hero and the YouTube thumbnails, notes rising */}
              <div aria-hidden className="mb-8 w-16">
                <PixelRadio />
              </div>
              <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl xl:text-7xl">
                Your Street,{" "}
                <span className="font-serif font-normal text-white/70">in ASCII</span>.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-white/75">
                The scenes that draw downtown in text characters are open source, each one a single HTML file. Draw a place
                you know, open a pull request, and it can air in a future ASCII edition with your name in the credits.{" "}
                <FmLink
                  event="fm_build"
                  props={{ from: "places" }}
                  href={`${REPO}/issues`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
                >
                  {["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][PLACES.length] ?? PLACES.length} places are waiting
                </FmLink>
                , from {PLACES[0][1]} to {PLACES[3][1]}.
              </p>
              <div className="mt-8 flex w-full max-w-md gap-2">
                <FmLink
                  event="fm_build"
                  props={{ from: "build" }}
                  href={REPO}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-3 text-[13px] font-medium text-gray-900 transition-colors duration-200 hover:bg-gray-100 sm:text-sm"
                >
                  <GitHubIcon className="h-4 w-4 shrink-0" /> Open it on GitHub
                </FmLink>
                <FmLink
                  event="fm_build"
                  props={{ from: "guide" }}
                  href={`${REPO}/blob/main/CONTRIBUTING.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-white/5 px-3 text-[13px] font-medium text-white/85 transition-colors duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white sm:text-sm"
                >
                  Read the guide <ArrowUpRight className="h-4 w-4 shrink-0" />
                </FmLink>
              </div>

            </div>

            <div className="min-w-0">
              <div className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3">
                  <a
                    href={`${REPO}/blob/main/scene/starter.html`}
                    className="truncate font-mono text-[12px] text-white/80 underline decoration-white/20 underline-offset-4 hover:decoration-white"
                  >
                    scene/starter.html
                  </a>
                  <p className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-white/50">MIT</p>
                </div>
                <pre className="overflow-x-auto px-5 py-5 font-mono text-[13px] leading-[1.75]">
                  <code>
                    {CODE.map(([code, note], i) => (
                      <span key={i} className="block whitespace-pre">
                        <span className="text-white/85">{code}</span>
                        {note && <span className="text-white/50">{"  // "}{note}</span>}
                        {!code && "\u00a0"}
                      </span>
                    ))}
                  </code>
                </pre>
                <p className="overflow-x-auto whitespace-nowrap border-t border-white/10 px-5 py-3.5 font-mono text-[12px] text-white/70">
                  <span className="select-none text-[#ff8200]">$ </span>git clone {REPO}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <noscript dangerouslySetInnerHTML={{ __html: plainEditions() }} />
    </>
  )
}
