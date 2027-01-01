import type { MetadataRoute } from "next"
import { publishedEventDocs, communityDocs } from "@/lib/public-data"
import { isListed } from "@/lib/event-visibility"
import { listPartners } from "@/lib/partners"
import { listCommunityProfiles } from "@/lib/communities"
import { topicFilters } from "@/lib/community-topics"

/**
 * The sitemap reads Firestore, so a community, partner or event added in the
 * admin is advertised to search engines without a deploy.
 *
 * It used to be a hand-maintained array of top-level pages only — it never
 * listed a single partner, community or event, which meant the pages most
 * worth indexing on an events site were the ones crawlers had to find on their
 * own. Every entry below the static block is generated.
 *
 * Rendered per request rather than at build time; without this the file would
 * be baked once and go stale the moment anything changed, which is the problem
 * it exists to solve.
 */
export const dynamic = "force-dynamic"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

/** Pages that exist in the repo rather than in Firestore. */
function staticRoutes(): MetadataRoute.Sitemap {
  const now = new Date()
  return [
    { url: baseUrl, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/events`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/buildingtogether`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/code-of-conduct`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    // Kept, but demoted: the room is closed and the page is a record of it,
    // not something to rank. See the closure notes before deciding whether it
    // stays at all.
    { url: `${baseUrl}/coworking-space`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/events/pysanantonio`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    // DreamTech's schedule at DreamWeek San Antonio 2027 (January 16–29, 2027)
    { url: `${baseUrl}/events/dreamtech`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/events/access-granted`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/events/the-model`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    // Back, because the route is back. This came out of the list when the
    // conference's page came down and the URL started answering 200 with a
    // noindex not-found page, which was a dead end to be crawling into. It now
    // resolves again at app/events/morehumanthanhuman — same URL as before, on
    // purpose, because sent speaker emails and whatever Google already indexed
    // both point here and a hyphenated slug would have left all of it broken.
    //
    // At 0.9 with the other three. It briefly sat at 0.5 on the understanding
    // that this conference had run its last edition; it is coming back, as the
    // second of DEVSA's two AI conferences, so it ranks with its siblings.
    { url: `${baseUrl}/events/morehumanthanhuman`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    // /devsatv stays out. It was a hard 404 and had been advertised at
    // priority 0.8.
    { url: `${baseUrl}/events/pysanantonio/2025`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: `${baseUrl}/events/zero-to-agent`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/branding`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/localhost`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/tv`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/follow`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/fm`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    // Where a group or student org asks to join; open to search since January 2027.
    { url: `${baseUrl}/organizers`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    // Open calls for speakers change as organizers open and close them.
    { url: `${baseUrl}/give-a-talk`, lastModified: now, changeFrequency: "daily", priority: 0.6 },
  ]
}

/** A stored time as a Date: the cached reads (lib/public-data.ts) hold ISO strings; older records may hold either. */
const stamp = (v: unknown): Date | undefined => {
  const t = typeof v === "string" ? new Date(v) : (v as { toDate?: () => Date } | undefined)?.toDate?.()
  return t && Number.isFinite(t.getTime()) ? t : undefined
}

/**
 * Published events only, and only ones that have not finished.
 *
 * A sitemap advertising last spring's meetup invites crawlers to spend budget
 * on pages that will never be useful again. Past events stay reachable and
 * indexable if already known — they are simply not promoted here.
 */
async function eventRoutes(): Promise<MetadataRoute.Sitemap> {
  const now = Date.now()
  return (await publishedEventDocs())
    .map((doc) => doc.data as FirebaseFirestore.DocumentData)
    .filter((d) => {
      // Link-only events are noindexed; listing them here would contradict that.
      if (!d.slug || !d.date || !isListed(d)) return false
      const start = new Date(d.date).getTime()
      const rawEnd = d.endTime ? new Date(d.endTime).getTime() : NaN
      // Same guard the UI uses: ignore an end time that is missing or lands
      // before its start, so a bad row is never dropped as "already over".
      const end = Number.isFinite(rawEnd) && rawEnd > start ? rawEnd : start + 7_200_000
      return end >= now
    })
    .map((d) => ({
      url: `${baseUrl}/events/${d.slug}`,
      lastModified: stamp(d.updatedAt) ?? stamp(d.createdAt) ?? new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }))
}

async function communityRoutes(): Promise<MetadataRoute.Sitemap> {
  return (await communityDocs()).map((doc) => ({
    url: `${baseUrl}/buildingtogether/${doc.id}`,
    lastModified: stamp(doc.data.updatedAt) ?? new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }))
}

/** The topic index and each topic that has groups today ("Python in San Antonio"); lib/community-topics.ts. */
async function topicRoutes(): Promise<MetadataRoute.Sitemap> {
  const topics = topicFilters(await listCommunityProfiles())
  return [
    { url: `${baseUrl}/buildingtogether/topics`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    ...topics.map((t) => ({
      url: `${baseUrl}/buildingtogether/topics/${t.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ]
}

async function partnerRoutes(): Promise<MetadataRoute.Sitemap> {
  const partners = await listPartners()
  return partners.map((p) => ({
    url: `${baseUrl}/buildingtogether/${p.id}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  /**
   * Each source is settled independently and a failure contributes nothing.
   *
   * A sitemap that 500s is worse than a short one: crawlers treat the error as
   * a signal about the site rather than about one Firestore call. If events are
   * unreachable, the partners and communities still ship.
   */
  const [events, communities, partners, topics] = await Promise.allSettled([
    eventRoutes(),
    communityRoutes(),
    partnerRoutes(),
    topicRoutes(),
  ])

  const settled = (r: PromiseSettledResult<MetadataRoute.Sitemap>) => {
    if (r.status === "fulfilled") return r.value
    console.error("Sitemap section failed:", r.reason)
    return []
  }

  const routes = [
    ...staticRoutes(),
    ...settled(events),
    ...settled(communities),
    ...settled(partners),
    ...settled(topics),
  ]

  // A partner and a community can share the /buildingtogether/<id> namespace,
  // and duplicate <loc> entries make a sitemap invalid. First wins.
  const seen = new Set<string>()
  return routes.filter((r) => !seen.has(r.url) && seen.add(r.url))
}
