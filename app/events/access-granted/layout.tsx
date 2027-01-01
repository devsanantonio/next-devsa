import type React from "react"
import type { Metadata } from "next"
import { ACCESS_GRANTED, AG_HOOK, AG_NEXT, SASTW_URL } from "@/data/access-granted/2026"
import { jsonLdScript } from "@/lib/json-ld"
import { sessionEvents } from "@/lib/conference-sessions-jsonld"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

// Written for after the first edition. It used to advertise the open call for
// speakers and volunteers, a career corner and a threat-modeling workshop, and
// say "this week", all of which went stale on October 1.
// Leads with the hero's line (AG_HOOK, December 2026), so search and shares say what the page says.
const description = `Access Granted is ${AG_HOOK.positioning} ${AG_HOOK.turn} ${AG_NEXT} The first edition ran September 30, 2026 at Geekdom, powered by BSides San Antonio, DEF CON Group San Antonio, the San Antonio Hackers Association, UTSA CyberJedis and Alamo City Locksport.`

const title = "Access Granted — DEVSA's security conference in San Antonio"

// What search shows (January 2027), short enough for Google to show whole; shares and the structured data keep the long one.
const searchTitle = "Access Granted: Security Conference in San Antonio"
const searchDescription =
  "DEVSA's security conference in San Antonio, built with the city's hacker community: hacker talks and a lockpicking village. Back in summer 2027."

export const metadata: Metadata = {
  title: searchTitle,
  description: searchDescription,
  keywords: [
    "Access Granted",
    "Access Granted San Antonio",
    "San Antonio cybersecurity",
    "BSides San Antonio",
    "DEF CON Group San Antonio",
    "DC210",
    "San Antonio Hackers Association",
    "UTSA CyberJedis",
    "Alamo City Locksport",
    "lockpicking village",
    "SA Startup Week",
    "SA Tech Week",
    "Geekdom",
    "cybersecurity conference San Antonio",
    "DEVSA",
  ],
  authors: [{ name: "DEVSA Community" }],
  creator: "DEVSA",
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/events/access-granted",
  },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/events/access-granted`,
    siteName: "DEVSA",
    images: [
      {
        url: `${siteUrl}/api/og/access-granted`,
        width: 1200,
        height: 630,
        alt: "Access Granted — September 30, 2026 at Geekdom, San Antonio",
        type: "image/png",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [`${siteUrl}/api/og/access-granted`],
    creator: "@devsatx",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

export default function AccessGrantedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const location = {
    "@type": "Place",
    name: ACCESS_GRANTED.venue,
    address: {
      "@type": "PostalAddress",
      streetAddress: ACCESS_GRANTED.address.street,
      addressLocality: ACCESS_GRANTED.address.city,
      addressRegion: ACCESS_GRANTED.address.region,
      postalCode: ACCESS_GRANTED.address.postalCode,
      addressCountry: ACCESS_GRANTED.address.country,
    },
  }
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: ACCESS_GRANTED.name,
    description,
    startDate: ACCESS_GRANTED.start,
    endDate: ACCESS_GRANTED.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: `${siteUrl}/events/access-granted`,
    // Free and drop-in, which is worth saying in structured data — it is the
    // first thing the badges say on the page too.
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      url: `${siteUrl}/events/access-granted`,
    },
    location,
    subEvent: sessionEvents("access-granted", "2026-09-30", "-05:00", location),
    // The week that contains this event — the schema.org-correct way to say
    // "part of SA Startup + Tech Week" rather than listing it as an organizer.
    superEvent: {
      "@type": "Event",
      name: ACCESS_GRANTED.superEvent.name,
      startDate: ACCESS_GRANTED.superEvent.start,
      endDate: ACCESS_GRANTED.superEvent.end,
      url: SASTW_URL,
    },
    // DEVSA's conference. The groups on the wall powered the first edition
    // and are named in the description; this used to list all six as
    // organizers, which said the conference was theirs.
    organizer: {
      "@type": "Organization",
      name: "DEVSA",
      url: "https://www.devsa.community/",
    },
    // Geekdom gave the room in kind and is the location; on this site "sponsor" means paid.
    image: `${siteUrl}/api/og/access-granted`,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      {children}
    </>
  )
}
