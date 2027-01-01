import { PysaHero } from "@/components/pysa/2026/hero"
import { ConferenceBackLink } from "@/components/events/conference-back-link"
import { pysaSummary } from "@/components/pysa/2026/event-facts"
import { PYSA_2026, PYSA_COLORS, PYSA_DESCRIPTION, SASTW_URL } from "@/data/pysa/2026"
import { jsonLdScript } from "@/lib/json-ld"
import { sessionEvents } from "@/lib/conference-sessions-jsonld"
import { ArchiveCta2025 } from "@/components/pysa/2026/archive-cta"
import { PysaRoom } from "@/components/pysa/2026/room"
import { ConferenceLineup } from "@/components/events/conference-sections"
import { getConference } from "@/data/conferences"

/**
 * PySanAntonio, after the 2026 edition.
 *
 * Three things came off this page once the conference had run.
 *
 * The call for speakers, because there is nothing to submit to. Only the
 * section is gone — CFS_CLOSES, getCfsPhase and the form component all remain
 * in the repo, so next year's call is a one-line re-add rather than a rebuild.
 *
 * The preview reel, because it was made to sell an afternoon that has already
 * happened. On the other two activations it still earns its place; here the
 * page's job has changed from "come to this" to "here is what it was", and a
 * trailer is the wrong register for a record.
 *
 * What replaces both is the room itself. The photograph leads because it
 * answers the question a trailer was answering badly — what the afternoon
 * actually looked like, and how full it was — and the schedule follows it,
 * because that is the order someone reads a record in: the room, then what
 * happened in it.
 */
export const revalidate = 3600

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

export default function PySanAntonioPage() {
  const conference = getConference("pysanantonio")
  const location = {
    "@type": "Place",
    name: PYSA_2026.venue,
    address: {
      "@type": "PostalAddress",
      streetAddress: PYSA_2026.address.street,
      addressLocality: PYSA_2026.address.city,
      addressRegion: PYSA_2026.address.region,
      postalCode: PYSA_2026.address.postalCode,
      addressCountry: PYSA_2026.address.country,
    },
  }
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: PYSA_2026.name,
    description: PYSA_DESCRIPTION,
    startDate: PYSA_2026.start,
    endDate: PYSA_2026.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: `${siteUrl}/events/pysanantonio`,
    location,
    subEvent: sessionEvents("pysanantonio", "2026-10-02", "-05:00", location),
    // The week that contains this event — the schema.org-correct way to say
    // "part of SA Startup + Tech Week" rather than listing it as an organizer.
    superEvent: {
      "@type": "Event",
      name: PYSA_2026.superEvent.name,
      startDate: PYSA_2026.superEvent.start,
      endDate: PYSA_2026.superEvent.end,
      url: SASTW_URL,
    },
    // DEVSA alone: the partners are named in the description, and schema.org
    // has no "community partner" role that would not overstate them.
    organizer: {
      "@type": "Organization",
      name: "DEVSA",
      url: "https://www.devsa.community/",
    },
    // Geekdom gave the room in kind and is the location; on this site "sponsor" means paid.
    image: `${siteUrl}/api/og/pysanantonio`,
  }

  return (
    <main className="overflow-x-hidden bg-[#0a0a0a]" data-bg-type="dark">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <ConferenceBackLink accent={PYSA_COLORS.blue} />
      <PysaHero />
      {/* The afternoon, whose intro line carries the edition's date, hours, room and count (December 2026;
          that used to be a separate row of facts), then the room. */}
      {conference && (
        <>
          <ConferenceLineup conference={conference} edition="second" summary={pysaSummary(conference)} />
          {/* The room after the schedule, as The Model's page ends (December 2026). The single room photo that
              sat between the facts and the schedule leads this grid now, rather than standing on its own. */}
          <PysaRoom />
        </>
      )}
      <ArchiveCta2025 />
    </main>
  )
}
