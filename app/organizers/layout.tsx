import type React from "react"
import type { Metadata } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

const title = "Organizer Access"
const description =
  "Your seat is open. Run a community group or a student org? Organizer access puts it on one calendar, one directory, one audience: post events with co-hosts, keep your group's page current, take RSVPs and open calls for speakers. Free for San Antonio tech communities."

/**
 * noindex, but the share card still matters: this is the link an organizer
 * passes to someone else running a group, so it gets unfurled in Slack and
 * iMessage far more often than it gets crawled.
 */
export const metadata: Metadata = {
  title,
  description,
  robots: {
    index: false,
    follow: false,
  },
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
