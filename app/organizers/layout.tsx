import type React from "react"
import type { Metadata } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

const title = "Organizer Access"
const description =
  "Your seat is open. Run a community group or a student org? Organizer access puts it on one calendar, one directory, one audience: post events with co-hosts, keep your group's page current, take RSVPs and open calls for speakers. Free for San Antonio tech communities."

// What search shows (January 2027), in the words someone running a group types. Shares keep "Your seat is open."
const searchTitle = "List Your Tech Group and Events in San Antonio"
const searchDescription =
  "Run a San Antonio tech group or student org? Post events to the community calendar, get a directory page, take RSVPs and find speakers. Free, from DEVSA."

/**
 * Open to search since January 2027. It was noindex while it sat in the main nav as "For Organizers", so a group leader
 * looking for somewhere to list a San Antonio tech event couldn't find the page that does it. Every request is still
 * reviewed by an admin. The share card matters as much: this is the link one organizer passes to another.
 */
export const metadata: Metadata = {
  title: searchTitle,
  description: searchDescription,
  keywords: ["list a tech event San Antonio", "San Antonio tech group organizers", "start a tech meetup San Antonio", "San Antonio community calendar submit event", "student org events San Antonio", "tech meetup RSVP", "find speakers San Antonio", "DEVSA"],
  alternates: { canonical: "/organizers" },
  openGraph: {
    title: `${title} | DEVSA`,
    description,
    url: `${siteUrl}/organizers`,
    siteName: "DEVSA",
    images: [
      {
        url: `${siteUrl}/api/og/organizers`,
        width: 1200,
        height: 630,
        alt: "Your seat is open. DEVSA organizer access",
        type: "image/png",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | DEVSA`,
    description,
    images: [`${siteUrl}/api/og/organizers`],
  },
}

export default function OrganizersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
