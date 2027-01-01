import type React from "react"
import { THE_MODEL } from "@/data/the-model/2026"
import { SASTW_URL } from "@/data/access-granted/2026"
import { jsonLdScript } from "@/lib/json-ld"
import { getConference } from "@/data/conferences"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

/**
 * Structured data for The Model (December 2026), as Access Granted and PySanAntonio have had: an Event with the
 * same description as the page's metadata and the hero (THE_MODEL.tagline), so search engines and the share
 * card say one thing. The metadata itself stays in page.tsx.
 */
/** "Joshua Collins and Michael Smith, moderated by Katherine Rico" as its three people; who powered a talk isn't one. */
const people = (line = "") =>
  line
    .replace(/, powered by .*$/, "")
    .split(/, moderated by | and |, /)
    .map((n) => n.trim())
    .filter(Boolean)
    .map((name) => ({ "@type": "Person", name }))

export default function TheModelLayout({ children }: { children: React.ReactNode }) {
  const location = {
    "@type": "Place",
    name: THE_MODEL.venue,
    address: { "@type": "PostalAddress", streetAddress: "110 E Houston St", addressLocality: "San Antonio", addressRegion: "TX", postalCode: "78205", addressCountry: "US" },
  }
  // the talks and who gave them, from the page's own list, so a search for a speaker can find the conference
  const sessions = getConference("the-model")?.sessions ?? []
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: THE_MODEL.name,
    description: `${THE_MODEL.tagline.setup} ${THE_MODEL.tagline.turn}`,
    startDate: THE_MODEL.start,
    endDate: THE_MODEL.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: `${siteUrl}/events/the-model`,
    isAccessibleForFree: true,
    location,
    subEvent: sessions.map((s) => {
      const [h, m] = (s.time ?? "").replace(" PM", "").split(":")
      return {
        "@type": "Event",
        name: s.title,
        startDate: `2026-09-28T${Number(h) + 12}:${m}:00-05:00`,
        location,
        performer: people(s.people),
      }
    }),
    // Run during the week, not the week's: the schema.org way to say so without listing it as an organizer.
    superEvent: {
      "@type": "Event",
      name: "San Antonio Startup + Tech Week 2026",
      startDate: "2026-09-28",
      endDate: "2026-10-02",
      url: SASTW_URL,
    },
    organizer: { "@type": "Organization", name: "DEVSA", url: "https://www.devsa.community/" },
    image: `${siteUrl}/api/og/the-model`,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      {children}
    </>
  )
}
