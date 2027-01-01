/**
 * The 404's guess at what a visitor meant (app/not-found.tsx), kept free of Firestore so it can be tested on its
 * own (not-found-suggest.test.ts). lib/not-found.ts builds the index it searches.
 */

/** `at`: start time in ms, so a recurring event is suggested by its next date, not its last. */
type IndexEvent = { title: string; slug: string; history: string[]; day: string; at: number }
type IndexGroup = { id: string; name: string }
export type NotFoundIndex = { events: IndexEvent[]; groups: IndexGroup[]; partners: { id: string; name: string }[] }

/** The site's own pages, for a mistyped top-level address (/evnts, /about-us, /givea-talk). */
const PAGES: { href: string; label: string; keys: string[] }[] = [
  { href: "/events", label: "the Community Calendar", keys: ["events", "event", "calendar"] },
  { href: "/buildingtogether", label: "Partners & Communities", keys: ["buildingtogether", "building-together", "partners", "communities", "groups"] },
  { href: "/about", label: "About DEVSA", keys: ["about", "about-us"] },
  { href: "/tv", label: "DEVSA TV", keys: ["tv", "devsa-tv"] },
  { href: "/fm", label: "DEVSA FM", keys: ["fm", "devsa-fm", "radio"] },
  { href: "/give-a-talk", label: "Give a talk", keys: ["give-a-talk", "speak", "speakers", "talk"] },
  { href: "/organizers", label: "For Organizers", keys: ["organizers", "organizer"] },
  { href: "/follow", label: "Every channel", keys: ["follow", "links", "social"] },
  { href: "/contact", label: "Contact", keys: ["contact"] },
  { href: "/buildingtogether#donate", label: "Donate", keys: ["donate", "donations", "give", "support"] },
  { href: "/coworking-space", label: "the coworking space", keys: ["coworking-space", "coworking", "cowork"] },
  { href: "/code-of-conduct", label: "Code of Conduct", keys: ["code-of-conduct", "coc", "conduct"] },
  { href: "/localhost", label: "localhost:210", keys: ["localhost", "210"] },
  { href: "/events/dreamtech", label: "DreamTech at DreamWeek San Antonio", keys: ["dreamtech", "dreamweek", "dream-tech", "dream-week", "dwsa"] },
  { href: "/events/the-model", label: "The Model", keys: ["the-model", "themodel", "model"] },
  { href: "/events/access-granted", label: "Access Granted", keys: ["access-granted", "accessgranted"] },
  { href: "/events/pysanantonio", label: "PySanAntonio", keys: ["pysanantonio", "pysa", "pysa-2026"] },
  { href: "/events/morehumanthanhuman", label: "More Human Than Human", keys: ["morehumanthanhuman", "more-human-than-human", "more-human", "mhth"] },
]

const norm = (s: string) => decodeURIComponentSafe(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
function decodeURIComponentSafe(s: string) { try { return decodeURIComponent(s) } catch { return s } }

function lev(a: string, b: string): number {
  const m = a.length, n = b.length
  if (!m || !n) return m || n
  let prev = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    const cur = [i]
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = cur
  }
  return prev[n]
}

/**
 * How alike a mistyped address segment is to a real one, 0..1: the best of three readings. Edit distance catches
 * typos (techtuesdays → tech-tuesdays); a shared start catches a dropped suffix (tech-tuesdays → tech-tuesdays-oct-20);
 * shared words catch reordering and partial titles.
 */
function similarity(seg: string, key: string): number {
  if (!seg || !key) return 0
  if (seg === key) return 1
  const edit = 1 - lev(seg, key) / Math.max(seg.length, key.length)
  const prefix = seg.length >= 4 && (key.startsWith(seg) || seg.startsWith(key)) ? 0.86 : 0
  const a = new Set(seg.split("-").filter((w) => w.length > 1)), b = new Set(key.split("-").filter((w) => w.length > 1))
  const shared = [...a].filter((w) => b.has(w)).length
  const words = shared ? (shared / Math.max(a.size, b.size)) * 0.9 : 0
  return Math.max(edit, prefix, words)
}

export type Suggestion = { href: string; label: string; detail?: string }

/** Up to two guesses for a path that didn't resolve, best first; none below a confident match. */
export function suggest(path: string, index: NotFoundIndex | null, now = Date.now()): Suggestion[] {
  const segs = path.split(/[?#]/)[0].split("/").filter(Boolean).map(norm).filter(Boolean)
  if (!segs.length) return []
  const last = segs[segs.length - 1]
  const scored: (Suggestion & { score: number })[] = []
  const add = (s: Suggestion, score: number) => { if (score >= 0.7) scored.push({ ...s, score }) }

  // the site's pages are matched on the last segment only: for /events/<typo> the parent page (the calendar) is
  // already the page's first button, and offering it as a guess only crowds out the real one
  for (const p of PAGES) add({ href: p.href, label: p.label }, Math.max(...p.keys.map((k) => similarity(last, k) * (segs.length === 1 ? 1 : 0.95))))
  if (index) {
    // A recurring event (Tech Tuesdays) is many records with one title: offer one, its next date, or its latest
    // if none is coming. An old address still matches through the record it belonged to, but the link is the one
    // to come; a past session is no help to someone looking for the series.
    const byTitle = new Map<string, IndexEvent[]>()
    for (const e of index.events) byTitle.set(norm(e.title), [...(byTitle.get(norm(e.title)) ?? []), e])
    for (const [title, runs] of byTitle) {
      const soon = runs.filter((e) => e.at >= now - 3 * 3600_000).sort((a, b) => a.at - b.at)[0]
      const pick = soon ?? [...runs].sort((a, b) => b.at - a.at)[0]
      const keys = [title, ...runs.flatMap((e) => [e.slug, ...e.history])]
      add({ href: `/events/${pick.slug}`, label: pick.title, detail: pick.day }, Math.max(...keys.map((k) => similarity(last, k))) + (soon ? 0.02 : 0))
    }
    for (const g of index.groups) add({ href: `/buildingtogether/${g.id}`, label: g.name }, Math.max(similarity(last, g.id), similarity(last, norm(g.name))))
    for (const p of index.partners) add({ href: `/buildingtogether/${p.id}`, label: p.name }, Math.max(similarity(last, p.id), similarity(last, norm(p.name))))
  }

  const seen = new Set<string>()
  const ranked = scored
    .sort((a, b) => b.score - a.score)
    .filter((s) => (seen.has(s.href) ? false : (seen.add(s.href), true)))
  // a second guess only when it is nearly as good as the first; otherwise it is noise beside the right answer
  return ranked
    .filter((s, i) => i === 0 || (i === 1 && s.score >= ranked[0].score - 0.08))
    .map(({ href, label, detail }) => ({ href, label, detail }))
}
