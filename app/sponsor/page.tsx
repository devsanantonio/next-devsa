import type { Metadata } from "next"
import { listCommunities, listCommunityProfiles } from "@/lib/communities"
import { calendarRecord, ownEventCount } from "@/lib/calendar-record"
import { topicFilters } from "@/lib/community-topics"
import { SponsorPage } from "@/components/sponsor/sponsor-page"
import { discordMembers } from "@/lib/discord-members"

/**
 * The 2027 sponsor packet, on the web: link-only.
 *
 * It is sent to sponsors by link (outreach emails, follow-ups), so it carries prices and a commit-by date that
 * the public site does not. Nothing links to it: not the nav, the footer or the sitemap, and its metadata is
 * noindex; the PDF says the same in a header (next.config.ts). It is not in robots.txt's disallow list on purpose, because a crawler that cannot fetch the page
 * cannot see its noindex either.
 *
 * Its figures read the live directory and calendar where the site has them (the group count,
 * the stack, events since 2024), so the page does not go stale the way the PDF did; the rest are dated in
 * place. The printable PDF is rendered from design/sponsor-packet/packet.html.
 */

export const metadata: Metadata = {
  title: "Meet San Antonio's Builders · DEVSA 2027 Sponsorship",
  description: "DEVSA's 2027 sponsorship: four conferences, one a quarter, and the tech groups where San Antonio's learners and builders meet.",
  // none of the site-wide search keywords: this page isn't for search
  keywords: null,
  robots: { index: false, follow: false, nocache: true },
  openGraph: {
    title: "Meet San Antonio's Builders · DEVSA 2027 Sponsorship",
    description: "Four conferences a year and one channel for the city's tech groups. DEVSA's 2027 sponsorship.",
    url: "/sponsor",
    siteName: "DEVSA",
    type: "website",
    images: [{ url: "/api/og/sponsor", width: 1200, height: 630, alt: "Meet San Antonio's builders: a full room at a DEVSA event. DEVSA's 2027 sponsorship." }],
  },
  // the root layout's twitter card points at the homepage's image, so without this X and some Slack previews kept it
  twitter: {
    card: "summary_large_image",
    title: "Meet San Antonio's Builders · DEVSA 2027 Sponsorship",
    description: "Four conferences a year and one channel for the city's tech groups. DEVSA's 2027 sponsorship.",
    images: ["/api/og/sponsor"],
  },
}

/** The commit-by date on the closing card, January 31, 2027, ends at midnight San Antonio time (CST, UTC-6). */
const COMMIT_BY_ENDS = Date.parse("2027-02-01T00:00:00-06:00")

function commitByOpen(): boolean {
  return Date.now() < COMMIT_BY_ENDS
}

export default async function Page() {
  const [communities, profiles, record, own, discord] = await Promise.all([
    listCommunities(),
    listCommunityProfiles(),
    calendarRecord(),
    ownEventCount(),
    discordMembers(896),
  ])
  const stack = topicFilters(profiles).map((t) => ({
    label: t.name,
    short: t.label,
    groups: t.ids.map((id) => profiles.find((p) => p.id === id)?.name.trim() ?? "").filter(Boolean),
  }))
  return (
    <SponsorPage
      groupCount={communities.length}
      stack={stack}
      since2024={record?.since2024 ?? "600+"}
      in2026={record?.in2026 ?? null}
      ownEvents={own ?? 40}
      discord={discord}
      commitByOpen={commitByOpen()}
    />
  )
}
