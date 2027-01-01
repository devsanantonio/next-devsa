import type React from "react"
import { THE_MODEL } from "@/data/the-model/2026"
import { SASTW_URL } from "@/data/access-granted/2026"
import { jsonLdScript } from "@/lib/json-ld"
import { sessionEvents } from "@/lib/conference-sessions-jsonld"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

/**
 * Structured data for The Model (December 2026), as Access Granted and PySanAntonio have had: an Event with the
 * same description as the page's metadata and the hero (THE_MODEL.tagline), so search engines and the share
 * card say one thing. The metadata itself stays in page.tsx.
 */
export default function TheModelLayout({ children }: { children: React.ReactNode }) {
  const location = {
    "@type": "Place",
    name: THE_MODEL.venue,
    address: { "@type": "PostalAddress", streetAddress: "110 E Houston St", addressLocality: "San Antonio", addressRegion: "TX", postalCode: "78205", addressCountry: "US" },
  }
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
    subEvent: sessionEvents("the-model", "2026-09-28", "-05:00", location),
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
