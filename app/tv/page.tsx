import type { Metadata } from "next"
import { TvCrtHero } from "@/components/tv/tv-crt-hero"
import { TvThisEpisode } from "@/components/tv/tv-this-episode"
import { TvUpNext } from "@/components/tv/tv-up-next"
import { TV_LISTED, tvEpisodes, tvWatchUrl } from "@/lib/devsa-tv"
import { jsonLdScript } from "@/lib/json-ld"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

// The title and description say what the page's hero says (2026-12-03): its title, its hook, and the two ways to
// watch. The description leads with the hook and the channels, so the part search results show (about 155
// characters) is the whole pitch; the episode on air follows, from lib/devsa-tv.ts, so it changes with the show. A function, not a
// constant: the page renders per request, and moves to a new episode when it airs without a deploy.
const TITLE = "DEVSA TV — Watch San Antonio Build, Twice a Week on TVSA"
// What search shows (January 2027): that it is a tech show, and where to watch. The page's own line stays on the share
// card. The title is absolute, so the layout's template doesn't add DEVSA a second time.
const SEARCH_TITLE = "DEVSA TV: San Antonio's Tech Show on TVSA and YouTube"
const SEARCH_DESCRIPTION =
  "San Antonio's tech show: a local group and a featured talk, twice a week on TVSA (Spectrum 20, Grande 19, AT&T 99) and anytime on YouTube. Made by DEVSA."
const KEYWORDS = ["DEVSA TV", "San Antonio tech show", "TVSA", "TVSA public access", "San Antonio public access TV", "San Antonio tech talks", "tech talks on TV", "San Antonio tech YouTube", "RowdyHacks", "DreamWeek San Antonio", "DEVSA"]

const short = () => {
  const { onAir } = tvEpisodes()
  return (
    `DEVSA TV puts San Antonio's tech community on TV: twice a week on TVSA (Spectrum 20, Grande 19, AT&T 99) and on demand on YouTube.` +
    (onAir ? ` Now on air: ${onAir.spotlight.what}, and ${onAir.talk.who} on “${onAir.talk.title}”` : "")
  )
}

/**
 * DEVSA TV: one page on its own route (not under /events). TVSA approved DEVSA
 * programming on 2026-10-29, and episode 1 premiered on TVSA on 2026-12-03.
 * The schedule and episodes are in lib/devsa-tv.ts, which the hero, the
 * episodes, this metadata and the JSON-LD all read; lib/llms.ts and the share
 * card (app/api/og/tv) say the times in words, so update them with it.
 */
export function generateMetadata(): Metadata {
  const description = short()
  return {
    title: { absolute: SEARCH_TITLE },
    description: SEARCH_DESCRIPTION,
    keywords: KEYWORDS,
    alternates: { canonical: "/tv" },
    openGraph: {
      title: TITLE,
      description,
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
      description,
      images: [`${siteUrl}/api/og/tv`],
      creator: "@devsatx",
      site: "@devsatx",
    },
  }
}

export default function TvPage() {
  const { watchable } = tvEpisodes()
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
            description: short(),
            mainEntity: {
              "@type": "TVSeries",
              name: "DEVSA TV",
              description:
                "A tech show from DEVSA, the nonprofit connecting San Antonio's tech groups: each episode spotlights a local group and features a talk by one of the city's builders.",
              startDate: "2026-12-03",
              numberOfEpisodes: TV_LISTED.length,
              episode: TV_LISTED.map((e) => ({
                "@type": "TVEpisode",
                episodeNumber: Number(e.n),
                name: `${e.edition}: ${e.spotlight.what}, and ${e.talk.title}`,
                description: `A community spotlight on ${e.spotlight.what} with ${e.spotlight.who}, and a featured talk, "${e.talk.title}", by ${e.talk.who}, ${e.talk.role}.`,
                datePublished: e.airs.slice(0, 10),
                ...(e.youtubeId ? { url: tvWatchUrl(e.youtubeId) } : {}),
                // the episode's video, once it has premiered: what a video result needs
                ...(e.youtubeId && watchable(e)
                  ? {
                      video: {
                        "@type": "VideoObject",
                        name: `DEVSA TV Episode ${Number(e.n)}: ${e.talk.title}`,
                        description: `A community spotlight on ${e.spotlight.what} with ${e.spotlight.who}, and a featured talk by ${e.talk.who}, ${e.talk.role}.`,
                        thumbnailUrl: `https://i.ytimg.com/vi/${e.youtubeId}/maxresdefault.jpg`,
                        uploadDate: e.onYoutube,
                        ...(e.seconds && { duration: `PT${Math.floor(e.seconds / 60)}M${e.seconds % 60}S` }),
                        embedUrl: `https://www.youtube.com/embed/${e.youtubeId}`,
                        url: tvWatchUrl(e.youtubeId),
                      },
                    }
                  : {}),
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
