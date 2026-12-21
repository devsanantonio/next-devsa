import { Metadata } from "next"
import { EventsVisitMarker } from "@/components/events/conference-back-link"
import { CommunityEventsSection } from "@/components/events/community-events-section"
import { FeaturedDreamtech } from "@/components/events/featured-dreamtech"
import { listCommunities } from "@/lib/communities"
import { jsonLdScript } from "@/lib/json-ld"
import { listPublishedEvents, upcoming, eventItemList } from "@/lib/group-events"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

export const metadata: Metadata = {
  title: "Tech Events & Meetups in San Antonio | DEVSA Community Calendar",
  description: "Every tech meetup, workshop and conference in San Antonio, in one calendar — Python, Linux, .NET, AI, agents, game dev, UX, data, security, AWS, Google.",
  keywords: [
    "San Antonio tech events",
    "tech meetups San Antonio",
    "developer events SA",
    "programming workshops San Antonio",
    "DEVSA events",
    "networking events San Antonio",
    "coding meetups SA",
    "hackathons San Antonio",
    "tech conferences Texas",
    "San Antonio developer meetups",
    "free tech events SA",
    "software engineering events",
    "AI meetups San Antonio",
    "Python meetups San Antonio",
    "JavaScript meetups SA",
    "tech community calendar",
    "Alamo City tech events",
    "South Texas tech meetups",
  ],
  alternates: {
    canonical: "/events",
    types: {
      "application/rss+xml": `${siteUrl}/api/events/feed`,
    },
  },
  openGraph: {
    title: "Tech Events & Meetups in San Antonio | DEVSA",
    description: "Every tech meetup, workshop and conference in San Antonio, in one calendar. Subscribe and it stays current.",
    url: `${siteUrl}/events`,
    siteName: "DEVSA",
    images: [
      {
        url: `${siteUrl}/api/og/events`,
        width: 1200,
        height: 630,
        alt: "Tech Events & Meetups in San Antonio - DEVSA Community Calendar",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tech Events & Meetups in San Antonio | DEVSA",
    description: "Every tech meetup, workshop and conference in San Antonio, in one calendar. Subscribe and it stays current.",
    images: [`${siteUrl}/api/og/events`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

/**
 * No `revalidate`. It was set to an hour purely to keep the featured band's
 * call-for-speakers countdown accurate; with that line removed nothing this
 * page renders on the server expires — the event list, the search and the
 * month picker all fetch client-side, so they are live regardless of how long
 * the shell is cached.
 */
/**
 * `async`, so the headline's community count is rendered on the server.
 *
 * It was read from the client fetch inside CommunityEventsSection, which meant
 * the h1's paragraph painted "San Antonio's tech communities publish here",
 * waited for /api/communities, then swapped to "All 23 communities publish
 * here" — a visible copy change in the largest text on the page, with a reflow
 * behind it because the two strings are different lengths. That is what a
 * refresh looked like.
 *
 * The count is not live data in the sense the event list is: nobody needs it
 * to the second, and listCommunities() is already cached per render. Reading
 * it here puts it in the HTML, kills the swap, and means a crawler sees the
 * real number too.
 */
export default async function EventsPage() {
  const [communityCount, events] = await Promise.all([listCommunities().then((c) => c.length), listPublishedEvents()])
  // every upcoming event, as links in the HTML (see eventItemList): the list below is drawn in the browser
  const coming = upcoming(events)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Tech Events & Meetups in San Antonio",
            description: "Find upcoming tech events, developer meetups, coding workshops, hackathons, and networking events in San Antonio.",
            url: `${siteUrl}/events`,
            isPartOf: {
              "@type": "WebSite",
              name: "DEVSA",
              url: siteUrl,
            },
            about: {
              "@type": "Thing",
              name: "Technology Events in San Antonio",
            },
            provider: {
              "@type": "Organization",
              name: "DEVSA",
              url: siteUrl,
            },
          }),
        }}
      />
      {coming.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(eventItemList(coming, siteUrl, "Upcoming tech events in San Antonio")) }}
        />
      )}
      {/* The featured band goes INSIDE the calendar section, between its
          headline and its list — not above it.

          It used to lead the page at full viewport height, which meant this
          page opened with no calendar visible on a laptop and no sign that one
          existed. On the surface every entry point calls "Community Calendar",
          and on the surface whose value is being the city's neutral index,
          that put a permanent promo above twenty other groups' events.

          Passed as a slot so the calendar never has to know what is currently
          featured — that rotates, and the page is what decides.

          Nothing holds it now (emptied 2026-11-08). Texas Linux Fest held it
          last; FeaturedTxlf, FeaturedSastw, FeaturedDevsaEvent and
          FeaturedZeroToAgent are all still in components/events/, unwired. SASTW is
          annual and startup-week-band.tsx notes what to move when 2027 is
          dated. To change what is featured, change what is passed here. */}
      {/* Records that the calendar has been seen this session, so a conference
          page's back link knows whether history.back() has anywhere to land —
          and can therefore restore the reader's scroll position instead of
          dropping them at the top of the list. Renders nothing. */}
      <EventsVisitMarker />
      <main className="min-h-screen bg-white text-gray-900">
        {/* DreamTech's call lives in the calendar itself, as a strip above the first date (2026-12-07); it hides itself
            when the call closes (data/dreamtech/2027.ts), and can come out then. */}
        <CommunityEventsSection communityCount={communityCount} inList={<FeaturedDreamtech />} />
        {/* "Have a Talk in You?" was its own section here, with the community network. Both moved into the
            calendar's hero in November 2026: the network beside the h1, the call for speakers as its second ask. */}
        {/* The page ends here (November 2026). "The Ones We Run", DEVSA's four conferences as cards, came out:
            it said "Not the community calendar" about itself, and its cards showed past dates a calendar reader
            couldn't act on. The conferences are on the homepage, Building Together and in the footer, and an
            upcoming one appears on this calendar as an event, or in the featured slot above. */}
      </main>
    </>
  )
}
