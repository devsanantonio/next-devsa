import type { Metadata } from "next"
import { TheModelHero } from "@/components/the-model/2026/hero"
import { ConferenceBackLink } from "@/components/events/conference-back-link"
import { ConferenceLineup } from "@/components/events/conference-sections"
import { theModelSummary } from "@/components/the-model/2026/facts"
import { TheModelRoom } from "@/components/the-model/2026/room"
import { getConference } from "@/data/conferences"
import { MODEL_INK, MODEL_LAVENDER, MODEL_NEXT, THE_MODEL } from "@/data/the-model/2026"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

export const metadata: Metadata = {
  // What it is and where (January 2027), as More Human Than Human's says: "The Model" is two common words, so the title
  // has to carry AI, conference and San Antonio. The description is the hero's line (THE_MODEL.tagline) cut to what Google
  // shows; the OG and Twitter descriptions, the share card and the structured data in layout.tsx keep it whole.
  title: "The Model: AI Conference for Creators in San Antonio",
  description:
    "DEVSA's AI conference in San Antonio for creators, founders and builders, showing what they've made with AI. The second edition is coming in spring 2027.",
  keywords: ["The Model conference", "The Model DEVSA", "AI conference San Antonio", "AI conference for creators", "AI for creatives", "AI storytelling", "creator economy San Antonio", "generative AI conference Texas", "DEVSA"],
  alternates: { canonical: "/events/the-model" },
  openGraph: {
    title: "The Model — A DEVSA Conference",
    description: `${THE_MODEL.tagline.setup} ${THE_MODEL.tagline.turn} ${MODEL_NEXT}`,
    url: `${siteUrl}/events/the-model`,
    siteName: "DEVSA",
    type: "website",
    images: [
      {
        url: `${siteUrl}/api/og/the-model`,
        width: 1200,
        height: 630,
        alt: "The Model — a DEVSA conference in San Antonio",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Model — A DEVSA Conference",
    description: `${THE_MODEL.tagline.setup} ${THE_MODEL.tagline.turn} ${MODEL_NEXT}`,
    images: [`${siteUrl}/api/og/the-model`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

/**
 * The Model on the DEVSA site.
 *
 * It had no page here at all until now, which was the wrong way round: two of
 * the three Startup + Tech Week activations had routes, components and data
 * files, and this one had a color in a registry and nothing else.
 *
 * Deliberately a standing page rather than a call-for-speakers page. The
 * Access Granted route exists to run its open calls and says so; this one
 * exists because a conference DEVSA owns and intends to run again should have
 * a front door whether or not anything is open on it today. When there is a
 * date and a call, they go here.
 */
export default function TheModelPage() {
  const conference = getConference("the-model")

  return (
    <main
      className="overflow-x-hidden"
      style={{ backgroundColor: MODEL_INK }}
      data-bg-type="dark"
    >
      <ConferenceBackLink accent={MODEL_LAVENDER} />
      {/* The hero, then the afternoon (its intro line carries the date, hours, room and count; December 2026,
          replacing a row of facts), then the room. */}
      <TheModelHero />
      {conference && (
        <>
          <ConferenceLineup conference={conference} edition="first" summary={theModelSummary(conference)} />
          <TheModelRoom />
        </>
      )}

      {/* The page ends on the room (December 2026). The two buttons that sat under the gallery (Community
          Calendar, All DEVSA conferences) went: no other conference page ends that way, and the back link at the
          top and the footer already lead onward. */}
    </main>
  )
}
