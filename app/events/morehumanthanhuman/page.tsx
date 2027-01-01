import type { Metadata } from "next"
import { MoreHumanHero } from "@/components/more-human/hero"
import { ConferenceBackLink } from "@/components/events/conference-back-link"
import { ConferenceLineup } from "@/components/events/conference-sections"
import { moreHumanSummary } from "@/components/more-human/event-facts"
import { MoreHumanRoom } from "@/components/more-human/room"
import { getConference } from "@/data/conferences"
import { MH_HOOK, MH_NEXT } from "@/data/more-human/2026"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"
const MH_AMBER = "#ff9900"

// Leads with the hero's positioning (MH_HOOK), so search and shares say what
// the page says: AI for developers and engineers, The Model's counterpart.
const DESCRIPTION = `More Human Than Human is ${MH_HOOK.positioning} ${MH_HOOK.turn} ${MH_NEXT} The first edition, powered by 434 MEDIA, ran nine sessions at Geekdom in February 2026.`

export const metadata: Metadata = {
  // What it is and where (January 2027): "Developers and Engineers" alone never said conference, AI or San Antonio, the
  // words people type. The audience leads the description, which fits what Google shows; shares keep the full one.
  title: "More Human Than Human: AI Conference in San Antonio",
  description:
    "DEVSA's AI conference in San Antonio for developers and engineers: agents, software factories and harnesses. The second edition is coming in early 2027.",
  keywords: ["More Human Than Human", "AI conference San Antonio", "San Antonio AI conference 2027", "AI conference for developers", "AI engineering conference Texas", "AI agents conference", "software factory", "agent harness", "DEVSA"],
  alternates: { canonical: "/events/morehumanthanhuman" },
  openGraph: {
    title: "More Human Than Human — A DEVSA Conference",
    description: DESCRIPTION,
    url: `${siteUrl}/events/morehumanthanhuman`,
    siteName: "DEVSA",
    type: "website",
    images: [
      {
        url: `${siteUrl}/api/og/morehumanthanhuman`,
        width: 1200,
        height: 630,
        alt: "More Human Than Human — a DEVSA conference in San Antonio",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "More Human Than Human — A DEVSA Conference",
    description: `${MH_HOOK.positioning} ${MH_HOOK.turn}`,
    images: [`${siteUrl}/api/og/morehumanthanhuman`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

/**
 * More Human Than Human's page, restored.
 *
 * ## Why this URL and not a tidier one
 *
 * `/events/morehumanthanhuman`, unhyphenated, which is not what a new route
 * would be called — its siblings are /events/the-model and
 * /events/access-granted. It is this because the URL already exists in the
 * world: it is in speaker thank-you emails that were sent and cannot be
 * recalled, it was in the sitemap until the route came down, and it is what
 * search engines crawled. A hyphenated slug would be a second address for one
 * conference and would leave every one of those links still broken.
 *
 * `/events/pysanantonio` is unhyphenated too, so there was no convention to
 * break.
 *
 * The route coming down is what made those links dead ends — see the note in
 * app/sitemap.ts, which recorded the damage at the time and can now be undone.
 * A static segment beats the `[slug]` catch-all, the same way the other three
 * conference routes do, so this takes the URL back from the soft-404.
 *
 * ## What it has, and what it deliberately does not
 *
 * A masthead, the date rail and the running order. Not a room photograph, because this
 * conference has no wide establishing shot — the four frames in public/hero are
 * portrait and already carry the homepage's bridge — and not a grid of speaker
 * portraits, for the reason set out on `photo` in data/conferences.ts: the
 * headshots cover nine of fourteen slots and a lineup with faces on some rows
 * and not others looks broken. They are also hotlinked from the producer's
 * storage bucket, which is not a dependency this site should take on.
 *
 * The thing this conference does own is its running order, and that is now
 * here in full.
 */
export default function MoreHumanThanHumanPage() {
  const conference = getConference("more-human-than-human")

  return (
    <main className="overflow-x-hidden bg-black" data-bg-type="dark">
      <ConferenceBackLink accent={MH_AMBER} />
      <MoreHumanHero />
      {conference && <ConferenceLineup conference={conference} edition="first" summary={moreHumanSummary(conference)} />}

      {/* The room, as the other conference pages end (December 2026). The two buttons that sat here
          (Community Calendar, All DEVSA conferences) went, as they did on The Model: the back link at the top
          and the footer already lead onward. */}
      <MoreHumanRoom />
    </main>
  )
}
