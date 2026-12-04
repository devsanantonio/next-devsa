import type { Metadata } from "next"
import { TvCrtHero } from "@/components/tv/tv-crt-hero"
import { TvThisEpisode } from "@/components/tv/tv-this-episode"
import { TvUpNext } from "@/components/tv/tv-up-next"
import { TV_LISTED, TV_SCHEDULE, tvWatchUrl } from "@/lib/devsa-tv"
import { jsonLdScript } from "@/lib/json-ld"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

const TITLE = "DEVSA TV — On TVSA Every Wednesday and Thursday"
const SHORT = `DEVSA TV airs on TVSA, San Antonio's public access channel, ${TV_SCHEDULE} on Spectrum 20, Grande 19 and AT&T 99: community spotlights and tech talks from the groups DEVSA connects. Every episode is also on demand on DEVSA's YouTube.`

/**
 * DEVSA TV: one page on its own route (not under /events). TVSA approved DEVSA
 * programming on 2026-10-29, and episode 1 premiered on TVSA on 2026-12-03.
 * The schedule and episodes are in lib/devsa-tv.ts, which the hero, the
 * episodes, this metadata and the JSON-LD all read; lib/llms.ts and the share
 * card (app/api/og/tv) say the times in words, so update them with it.
 */
export const metadata: Metadata = {
  title: TITLE,
  description: SHORT,
  alternates: { canonical: "/tv" },
  openGraph: {
    title: TITLE,
    description: SHORT,
    url: `${siteUrl}/tv`,
    siteName: "DEVSA",
    type: "website",
    images: [
      {
        url: `${siteUrl}/api/og/tv`,
        width: 1200,
        height: 630,
        alt: "DEVSA TV: watch San Antonio build, on TVSA every Wednesday and Thursday",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SHORT,
    images: [`${siteUrl}/api/og/tv`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

export default function TvPage() {
  return (
    <>
      {/* What the page is, for search and for assistants: a TV series from DEVSA on
          TVSA's public access channel since December 2026, its episodes, and YouTube. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: TITLE,
            url: `${siteUrl}/tv`,
            description: SHORT,
            mainEntity: {
              "@type": "TVSeries",
              name: "DEVSA TV",
              description:
                "Programming from DEVSA, San Antonio's tech community nonprofit, featuring the groups, speakers and builders it connects.",
              startDate: "2026-12-03",
              numberOfEpisodes: TV_LISTED.length,
              episode: TV_LISTED.map((e) => ({
                "@type": "TVEpisode",
                episodeNumber: Number(e.n),
                name: `${e.edition}: ${e.spotlight.what}, and ${e.talk.title}`,
                description: `A community spotlight on ${e.spotlight.what} with ${e.spotlight.who}, and a featured talk, "${e.talk.title}", by ${e.talk.who}, ${e.talk.role}.`,
                ...(e.youtubeId ? { url: tvWatchUrl(e.youtubeId) } : {}),
              })),
              inLanguage: "en-US",
              productionCompany: { "@type": "Organization", name: "DEVSA", url: siteUrl },
              publication: {
                "@type": "BroadcastEvent",
                publishedOn: {
                  "@type": "BroadcastService",
                  name: "TVSA",
                  description: "The City of San Antonio's public access channel",
                  areaServed: { "@type": "City", name: "San Antonio, Texas" },
                },
              },
              sameAs: ["https://www.youtube.com/@devsatx"],
            },
          }),
        }}
      />
      {/* The page is a television (2026-12-03): the hero is a screen playing the episode on air, with the title
          and the schedule as broadcast graphics, and the close is the show's end card, a room at an event. It was
          tried at /tv/preview first and replaced a hero card, an episodes section and a closing section. */}
      <main className="bg-[#0e0e0e]">
        <TvCrtHero />
        <TvThisEpisode />
        <TvUpNext />
      </main>
    </>
  )
}
