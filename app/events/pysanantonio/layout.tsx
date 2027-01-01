import type React from "react"
import type { Metadata } from "next"
import { PYSA_DESCRIPTION } from "@/data/pysa/2026"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

/**
 * Written in the past tense, because the event is in the past.
 *
 * The title said "PySanAntonio — San Antonio's Python Conference | DEVSA" in
 * three places — the page title, the OpenGraph title and the Twitter title —
 * and went on saying it after the conference ran on 2 October 2026 and after
 * the call closed on 25 September. Every search result and every share of this
 * URL was promising a dated event and an open speaker call, both expired.
 *
 * The page's own components never had this problem: getCfsPhase() computes
 * from CFS_CLOSES and the OG card already flips to "Python conference". Only
 * these strings were hardcoded, which is exactly why they rotted — a constant
 * cannot notice a date passing.
 *
 * The brand is `returning` in data/conferences.ts, so the title names the
 * conference rather than an occurrence of it. That is the form that does not
 * need editing the day after the next one runs; when a date for the third is
 * set it belongs here as an addition, not as the whole title.
 */
// DEVSA's event, with Alamo Python and the PyTexas Foundation as community
// partners. This said "led by Alamo Python", and the JSON-LD and publisher
// named Alamo Python as organizer; neither organizes it or holds its brand.
// Leads with the hero's line (PYSA_HOOK, December 2026), so search and shares say what the page says.
const description = PYSA_DESCRIPTION

export const metadata: Metadata = {
  title: "PySanAntonio — San Antonio's Python Conference",
  // What search shows, short enough for Google to show whole; shares and the structured data keep the long one.
  description:
    "DEVSA's Python conference in San Antonio: an afternoon of talks on agents, testing and AI, with Python Jeopardy to close. Back for year three in fall 2027.",
  keywords: [
    "PySanAntonio",
    "PySanAntonio 2026",
    "PyTexas",
    "Python Conference",
    "San Antonio Python",
    "Alamo Python",
    "Geekdom",
    "SA Startup Week",
    "SA Tech Week",
    "Python Meetup",
    "Tech Conference San Antonio",
    "DEVSA",
  ],
  authors: [{ name: "DEVSA Community" }],
  creator: "DEVSA",
  publisher: "DEVSA",
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/events/pysanantonio",
  },
  openGraph: {
    title: "PySanAntonio — San Antonio's Python Conference | DEVSA",
    description,
    url: `${siteUrl}/events/pysanantonio`,
    siteName: "DEVSA",
    images: [
      {
        url: `${siteUrl}/api/og/pysanantonio`,
        width: 1200,
        height: 630,
        alt: "PySanAntonio II — October 2, 2026 at Geekdom, San Antonio",
        type: "image/png",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PySanAntonio — San Antonio's Python Conference | DEVSA",
    description,
    images: [`${siteUrl}/api/og/pysanantonio`],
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

/** The 2026 event's structured data is in page.tsx: here, it was also on /events/pysanantonio/2025, beside that year's. */
export default function PySanAntonioLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
