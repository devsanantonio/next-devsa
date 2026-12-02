import type React from "react"
import { MH_HOOK } from "@/data/more-human/2026"
import { jsonLdScript } from "@/lib/json-ld"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

/**
 * Structured data for More Human Than Human (December 2026), as the other three conference pages have: an Event
 * whose description is the hero's line (MH_HOOK), so search engines, link previews and the share card say one
 * thing. The metadata itself stays in page.tsx.
 *
 * 434 MEDIA powered the first edition but is not listed as a sponsor here: on this site "sponsor" means paid,
 * and a partner who gave in kind is credited as "powered by", in the description.
 */
export default function MoreHumanLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "More Human Than Human",
    description: `${MH_HOOK.positioning} ${MH_HOOK.turn}`,
    // February 28 is CST, so the offset is -06:00.
    startDate: "2026-02-28T13:00:00-06:00",
    endDate: "2026-02-28T17:00:00-06:00",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: `${siteUrl}/events/morehumanthanhuman`,
    location: {
      "@type": "Place",
      name: "Geekdom",
      address: {
        "@type": "PostalAddress",
        streetAddress: "110 E Houston St",
        addressLocality: "San Antonio",
        addressRegion: "TX",
        postalCode: "78205",
        addressCountry: "US",
      },
    },
    organizer: { "@type": "Organization", name: "DEVSA", url: "https://www.devsa.community/" },
    image: `${siteUrl}/api/og/morehumanthanhuman`,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      {children}
    </>
  )
}
