import type { Metadata } from "next"
import { GiveATalkClient } from "./give-a-talk-client"
import { communityDocs } from "@/lib/public-data"
import { byDisplayOrder, type Orderable } from "@/lib/firebase-admin"
import { CONFERENCE_CALLS } from "@/lib/conference-calls"
import { jsonLdScript } from "@/lib/json-ld"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

const TITLE = "Give a Talk in San Antonio"
const DESCRIPTION =
  "Give a talk in San Antonio: the tech community groups looking for speakers right now, in one place, or tell DEVSA your idea and we'll find the group it fits. Lightning talks, full talks and workshops; first talks welcome."
const SEARCH_DESCRIPTION =
  "San Antonio tech groups looking for speakers now, in one place. Pick a group or tell DEVSA your idea. Lightning talks to workshops, first talks welcome."

/** Per request, from the shared cached directory: a call opened or closed in the admin shows here at once. */
export const dynamic = "force-dynamic"

/**
 * Every open call for speakers: community groups' standing calls (opened by
 * their organizers in the admin, lib/speaker-calls.ts) and any DEVSA conference
 * whose call is open today. Read client-side so an organizer opening or closing
 * a call shows here at once, as the rest of the site's admin-managed content does.
 */
export const metadata: Metadata = {
  // What search shows (January 2027): "call for speakers", which is what people type, and a description that fits.
  // The warmer line stays on the share card.
  title: "Give a Talk in San Antonio: Calls for Speakers",
  description: SEARCH_DESCRIPTION,
  keywords: ["call for speakers San Antonio", "give a tech talk San Antonio", "speak at a tech meetup", "San Antonio tech speakers", "first-time speaker", "lightning talks San Antonio", "CFP San Antonio", "tech talk ideas", "DEVSA"],
  alternates: { canonical: "/give-a-talk" },
  openGraph: {
    title: `${TITLE} | DEVSA`,
    description: DESCRIPTION,
    url: `${siteUrl}/give-a-talk`,
    siteName: "DEVSA",
    // Its own card (app/api/og/give-a-talk), with the live number of open calls.
    images: [{ url: `${siteUrl}/api/og/give-a-talk`, width: 1200, height: 630, alt: "Give a talk in San Antonio, DEVSA" }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | DEVSA`,
    description: DESCRIPTION,
    images: [`${siteUrl}/api/og/give-a-talk`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

type OpenCall = { id: string; name: string; note: string }

async function openCalls(): Promise<OpenCall[]> {
  try {
    const rows = (await communityDocs()).map((d) => ({ id: d.id, ...d.data })) as (Orderable & { name?: string; speakersOpen?: boolean; speakersNote?: string | null })[]
    return rows
      .filter((g) => g.speakersOpen === true && g.name)
      .sort(byDisplayOrder)
      .map((g) => ({ id: g.id, name: g.name!.trim(), note: (g.speakersNote ?? "").replace(/\s+/g, " ").trim() }))
  } catch (error) {
    console.error("Open speaker calls fetch failed:", error)
    return []
  }
}

/**
 * The open calls as plain text with links, for readers that don't run JavaScript: AI assistants and some crawlers. The
 * page draws its list in the browser, so they read "Groups looking for speakers" and no groups. Browsers never show it.
 * One string, for the reason in app/page.tsx.
 */
function plainCalls(calls: OpenCall[]) {
  const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  const items = [
    ...CONFERENCE_CALLS.filter((c) => c.isOpen()).map((c) => `<li><a href="${siteUrl}${c.href}">${esc(c.name)}</a>, a DEVSA conference</li>`),
    ...calls.map((g) => `<li><a href="${siteUrl}/buildingtogether/${esc(g.id)}#speak">Speak at ${esc(g.name)}</a>${g.note ? `: ${esc(g.note)}` : ""}</li>`),
  ]
  return `<section><h2>Open calls for speakers in San Antonio</h2>${items.length ? `<ul>${items.join("")}</ul>` : "<p>No group has an open call right now.</p>"}<p>With an idea and no group in mind, send it to DEVSA with the form at ${siteUrl}/give-a-talk.</p></section>`
}

export default async function GiveATalkPage() {
  const calls = await openCalls()
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: TITLE,
            description: SEARCH_DESCRIPTION,
            url: `${siteUrl}/give-a-talk`,
            provider: { "@type": "Organization", name: "DEVSA", url: siteUrl },
            mainEntity: {
              "@type": "ItemList",
              name: "San Antonio tech groups looking for speakers",
              numberOfItems: calls.length,
              itemListElement: calls.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.name, url: `${siteUrl}/buildingtogether/${g.id}` })),
            },
          }),
        }}
      />
      <GiveATalkClient />
      <noscript dangerouslySetInnerHTML={{ __html: plainCalls(calls) }} />
    </>
  )
}
