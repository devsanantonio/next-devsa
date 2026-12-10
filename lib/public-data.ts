import { unstable_cache, revalidateTag } from "next/cache"
import { getDb, COLLECTIONS } from "@/lib/firebase-admin"

/**
 * The public site's reads of events, communities, partners and sponsors, cached across requests and cleared on every
 * admin write.
 *
 * Why this exists: every public surface used to read whole collections on every request, which is how CLAUDE.md's
 * "admin changes show immediately" rule was met. On 1 December 2026 the homepage became a server page (a
 * no-JavaScript summary for agents and crawlers), and a single homepage view grew to about 550 document reads:
 * all ~200 published events and the communities twice on the server, then the same events again from the browser
 * through /api/events. Daily reads went from about 185k to 330k–600k and the month was on course to blow the $5
 * Firestore budget. Writes were never the cost; they run under a hundred a day.
 *
 * The rule still holds, by a different route. Each read here is tagged, and `refreshPublic()` expires the tag
 * outright (`expire: 0`, no stale copy served) after any write. `logActivity` calls it for every event, community
 * and partner change, so every admin route that follows the "log after you write" rule is covered without doing
 * anything; the few writes that don't log (drag-to-reorder, the event audit fix, notify, the organizer handoff)
 * call it themselves. A new write route that changes what visitors see must do one or the other.
 *
 * The hour-long `revalidate` is only a backstop for writes that bypass the app (the Firebase console, a script).
 *
 * The admin's own reads (drafts, `includeAll`) stay live. Results go through JSON, so Firestore Timestamps are
 * turned into ISO strings first; code that did `createdAt?.toDate?.()` falls through to the string, as it does
 * for records that already stored one.
 */

export interface StoredDoc {
  id: string
  data: Record<string, unknown>
}

const TAGS = { event: "public-events", community: "public-communities", partner: "public-partners", sponsor: "public-sponsors" } as const
export type PublicKind = keyof typeof TAGS

const BACKSTOP_SECONDS = 3600

/** Timestamps to ISO strings, recursively, so nothing is lost on the cache's JSON round trip. */
function plain(value: unknown): unknown {
  if (value && typeof value === "object") {
    const t = value as { toDate?: () => Date }
    if (typeof t.toDate === "function") return t.toDate().toISOString()
    if (Array.isArray(value)) return value.map(plain)
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, plain(v)]))
  }
  return value
}

const toStored = (snap: FirebaseFirestore.QuerySnapshot): StoredDoc[] =>
  snap.docs.map((d) => ({ id: d.id, data: plain(d.data()) as Record<string, unknown> }))

/** Every published event, link-only ones included: callers that list events must still filter with isListed(). */
export const publishedEventDocs = unstable_cache(
  async () => toStored(await getDb().collection(COLLECTIONS.EVENTS).where("status", "==", "published").get()),
  ["public-events-v1"],
  { tags: [TAGS.event], revalidate: BACKSTOP_SECONDS },
)

/** Every community, unsorted: sort with byDisplayOrder as before. */
export const communityDocs = unstable_cache(
  async () => toStored(await getDb().collection(COLLECTIONS.COMMUNITIES).get()),
  ["public-communities-v1"],
  { tags: [TAGS.community], revalidate: BACKSTOP_SECONDS },
)

/** Every partner, unsorted. */
export const partnerDocs = unstable_cache(
  async () => toStored(await getDb().collection(COLLECTIONS.PARTNERS).get()),
  ["public-partners-v1"],
  { tags: [TAGS.partner], revalidate: BACKSTOP_SECONDS },
)

/** Every paid sponsor, active or not: the founding list keeps founders after they stop paying (lib/sponsor-levels.ts). */
export const sponsorDocs = unstable_cache(
  async () => toStored(await getDb().collection(COLLECTIONS.SPONSORS).get()),
  ["public-sponsors-v1"],
  { tags: [TAGS.sponsor], revalidate: BACKSTOP_SECONDS },
)

/** Call after a write to events, communities, partners or sponsors. Never throws: a failed refresh must not fail the save. */
export function refreshPublic(...kinds: PublicKind[]): void {
  for (const kind of kinds) {
    try {
      revalidateTag(TAGS[kind], { expire: 0 })
    } catch (err) {
      console.error(`Cache refresh failed for ${kind}:`, err)
    }
  }
}

export const isPublicKind = (kind: string): kind is PublicKind => kind in TAGS
