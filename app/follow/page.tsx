import type { Metadata } from "next"
import { FollowPage } from "@/components/follow/follow-page"
import { jsonLdScript } from "@/lib/json-ld"
import { listCommunities } from "@/lib/communities"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

const TITLE = "Follow DEVSA — One Channel"
const SHORT =
  "Every way to follow DEVSA: the community calendar, the Discord, Instagram, LinkedIn, X, YouTube, DEVSA TV and DEVSA FM. One channel for San Antonio's learners and builders."

/**
 * The address to say on air, put in a bio and print as a QR code (November 2026). /channel and /links redirect
 * here (next.config.ts). The page itself is components/follow/follow-page.tsx.
 */
export const metadata: Metadata = {
  // What search shows (January 2027): the channels by name, since people look for "DEVSA Discord" or "DEVSA Instagram".
  // Absolute, so the layout's template doesn't add DEVSA a second time. Shares keep "One Channel".
  title: { absolute: "Follow DEVSA: Discord, Instagram, LinkedIn and YouTube" },
  description:
    "Every way to follow DEVSA, San Antonio's channel for learners and builders: the calendar, Discord, Instagram, LinkedIn, X, YouTube, DEVSA TV and DEVSA FM.",
  keywords: ["follow DEVSA", "DEVSA Discord", "DEVSA Instagram", "DEVSA LinkedIn", "DEVSA YouTube", "devsatx", "San Antonio tech Discord", "DEVSA TV", "DEVSA FM"],
  alternates: { canonical: "/follow" },
  openGraph: {
    title: TITLE,
    description: SHORT,
    url: `${siteUrl}/follow`,
    siteName: "DEVSA",
    type: "website",
    images: [
      {
        url: `${siteUrl}/api/og/follow`,
        width: 1200,
        height: 630,
        alt: "One channel. Every place to find it: DEVSA's calendar, Discord, socials, DEVSA TV and DEVSA FM, at devsa.community/follow",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SHORT,
    images: [`${siteUrl}/api/og/follow`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

// Every channel, by name and address, for search and for assistants: the same list the page shows.
const CHANNELS: { name: string; url: string }[] = [
  { name: "Community Calendar", url: `${siteUrl}/events` },
  { name: "Discord", url: `${siteUrl}/discord` },
  { name: "Instagram", url: "https://instagram.com/devsatx" },
  { name: "LinkedIn", url: "https://linkedin.com/company/devsa" },
  { name: "X", url: "https://x.com/devsatx" },
  { name: "YouTube", url: "https://www.youtube.com/@devsatx" },
  { name: "DEVSA TV", url: `${siteUrl}/tv` },
  { name: "DEVSA FM", url: `${siteUrl}/fm` },
  { name: "GitHub", url: "https://github.com/devsanantonio" },
]

export default async function Page() {
  const groupCount = (await listCommunities()).length || 32
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: TITLE,
            url: `${siteUrl}/follow`,
            description: SHORT,
            about: { "@type": "Organization", name: "DEVSA", url: siteUrl },
            mainEntity: {
              "@type": "ItemList",
              name: "DEVSA's channels",
              itemListElement: CHANNELS.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: c.url })),
            },
          }),
        }}
      />
      <FollowPage groupCount={groupCount} />
    </>
  )
}
