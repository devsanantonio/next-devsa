import { unstable_cache } from "next/cache"
import { getDb, COLLECTIONS } from "@/lib/firebase-admin"
import { isListed } from "@/lib/event-visibility"
import { listCommunities } from "@/lib/communities"
import { listPartners } from "@/lib/partners"
import { formatDayShort, localDayKey } from "@/lib/event-display"
import type { NotFoundIndex } from "@/lib/not-found-suggest"

/**
 * What the 404 (app/not-found.tsx) needs to know, and its guess at what the visitor meant.
 *
 * Two costs it keeps down. A 404 is what scanners hit (/wp-admin, /.env, /xmlrpc.php), so a path that is plainly
 * a probe never touches Firestore: the page renders the house stickers and nothing else. And for real visitors the
 * index (listed events, groups, partners) is cached for a minute rather than read per request. That is a small,
 * deliberate exception to the site's "admin changes show immediately" rule, on the one surface nobody visits on
 * purpose: a group added in the admin reaches the 404's did-you-mean within a minute.
 *
 * Link-only (unlisted) events are never in the index. Suggesting one from a guessed address would hand out the
 * link its organizer chose not to publish.
 */

const PROBE = /\.(php|aspx?|jsp|cgi|env|ini|sql|bak|ya?ml|log|sh)(\/|$)|wp-|xmlrpc|phpmyadmin|cgi-bin|\/\.(git|env|aws|ssh)|\/(admin|administrator|vendor|backup)\.(zip|tar)/i
export const isProbe = (path: string) => PROBE.test(path)

export { suggest, type NotFoundIndex, type Suggestion } from "@/lib/not-found-suggest"

export const notFoundIndex = unstable_cache(
  async (): Promise<NotFoundIndex> => {
    const [events, groups, partners] = await Promise.all([
      getDb().collection(COLLECTIONS.EVENTS).where("status", "==", "published").get()
        .then((snap) => snap.docs.map((d) => d.data()).filter((e) => isListed(e as { unlisted?: unknown }) && e.slug && e.title))
        .catch(() => []),
      listCommunities(),
      listPartners().catch(() => []),
    ])
    return {
      events: events.map((e) => ({
        title: String(e.title),
        slug: String(e.slug),
        history: Array.isArray(e.slugHistory) ? e.slugHistory.map(String) : [],
        day: typeof e.date === "string" && Number.isFinite(new Date(e.date).getTime()) ? formatDayShort(localDayKey(e.date)) : "",
        at: typeof e.date === "string" ? new Date(e.date).getTime() || 0 : 0,
      })),
      groups: groups.map((g) => ({ id: g.id, name: g.name })),
      partners: partners.map((p) => ({ id: p.id, name: p.name })),
    }
  },
  ["not-found-index"],
  { revalidate: 60 },
)
