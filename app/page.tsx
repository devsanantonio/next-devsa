import type { Metadata } from "next"
import { HomePage } from "@/components/home/home-page"
import { publishedEventDocs } from "@/lib/public-data"
import { isListed } from "@/lib/event-visibility"
import { listCommunities, listCommunityProfiles } from "@/lib/communities"
import { groupsByTopic } from "@/lib/community-topics"

/**
 * The homepage route (December 2026). The page itself is the client component in components/home/home-page.tsx,
 * unchanged; this server wrapper exists for two things a client component can't do:
 *
 * - a canonical URL in the metadata (the root layout deliberately sets none, or every page would inherit "/")
 * - readable text for clients that don't run JavaScript (AI agents and some crawlers): a <noscript> summary of
 *   what DEVSA is and what's coming up on the calendar. The homepage's upcoming events load in the browser, so
 *   without this an agent reading the raw HTML saw headings and little else. Browsers never show it.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

const SITE = "https://www.devsa.community"

/**
 * The next few listed, published events, for the no-JavaScript summary. Empty if Firestore can't be read.
 *
 * Reads the shared, cached list (lib/public-data.ts) rather than querying per request: this page renders on
 * every visit, crawlers and agents included, and reading all ~200 published events here is what pushed daily
 * Firestore reads past the budget in December 2026. Past events are dropped here, in memory.
 */
async function upcoming(limit = 8) {
  try {
    const now = Date.now() - 3 * 3600_000
    return (await publishedEventDocs())
      .map((d) => d.data as { title?: string; slug?: string; date?: string; location?: string; communityName?: string; unlisted?: boolean })
      .filter((e) => e.title && e.slug && e.date && isListed(e) && new Date(e.date).getTime() >= now)
      .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime())
      .slice(0, limit)
  } catch {
    return []
  }
}

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Chicago",
  })

export default async function Page() {
  const [events, communities, profiles] = await Promise.all([
    upcoming(12),
    listCommunities().catch(() => []),
    listCommunityProfiles().catch(() => []),
  ])
  const byTopic = groupsByTopic(profiles)
  const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  const link = (href: string, label: string) => `<a href="${esc(href)}">${esc(label)}</a>`
  const html = [
    `<section class="page-shell py-12 text-gray-900">`,
    `<h2>What DEVSA is</h2>`,
    `<p>DEVSA is community infrastructure for San Antonio&#39;s learners and builders. San Antonio has never lacked people who build things; what it lacked was anything connecting them. DEVSA is that connection: one channel for the city&#39;s ${communities.length ? `${communities.length} ` : ""}tech groups and student orgs, with a shared community calendar every group publishes to, a public directory anyone can search, DEVSA TV on TVSA, the DEVSA Discord, and four conferences a year. It is a 501(c)(3) nonprofit run by a volunteer board.</p>`,
    events.length
      ? `<h2>Coming up on the community calendar</h2><ul>${events
          .map(
            (e) =>
              `<li>${link(`${SITE}/events/${e.slug}`, e.title!)}: ${esc(when(e.date!))}${e.location ? `, ${esc(e.location)}` : ""}${
                e.communityName ? ` (${esc(e.communityName)})` : ""
              }</li>`
          )
          .join("")}</ul>`
      : "",
    byTopic.length
      ? `<h2>San Antonio tech groups, by topic</h2><p>Each group runs itself and has its own page in DEVSA&#39;s directory, with its links and upcoming events.</p><ul>${byTopic
          .map(([topic, groups]) => `<li>${esc(topic)}: ${groups.map((g) => link(`${SITE}/buildingtogether/${g.id}`, g.name)).join(", ")}</li>`)
          .join("")}</ul>`
      : "",
    `<h2>Find your way in</h2><ul>`,
    `<li>${link(`${SITE}/events`, "Community calendar")}: every group&#39;s meetups, workshops and conferences, free to attend.</li>`,
    `<li>${link(`${SITE}/buildingtogether`, "Groups and partners")}: the directory of San Antonio&#39;s tech groups, by topic.</li>`,
    `<li>${link(`${SITE}/give-a-talk`, "Give a talk")}: groups looking for speakers right now.</li>`,
    `<li>${link(`${SITE}/organizers`, "For organizers")}: list your group&#39;s events and run its page.</li>`,
    `<li>${link(`${SITE}/discord`, "The DEVSA Discord")}: where the community talks between meetups.</li>`,
    `<li>${link(`${SITE}/about`, "About DEVSA")}, ${link(`${SITE}/contact`, "contact")} and ${link(`${SITE}/llms.txt`, "a summary for AI agents")}.</li>`,
    `</ul></section>`,
  ].join("")

  return (
    <>
      {/* 32 only if the directory can't be read */}
      <HomePage groupCount={communities.length || 32} />
      {/* One fixed string, not JSX children: with JSX inside <noscript>, React's streaming tried to place content
          into the block, which browsers don't parse when JavaScript is on, and threw on the homepage. */}
      <noscript dangerouslySetInnerHTML={{ __html: html }} />
    </>
  )
}
