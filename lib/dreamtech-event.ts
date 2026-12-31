import { DREAMTECH_DAYS, dreamtechSession } from "@/data/dreamtech/schedule-2027"
import { DREAMTECH_PATH } from "@/data/dreamtech/2027"

const last = DREAMTECH_DAYS[DREAMTECH_DAYS.length - 1]
const lastEnd = last.sessions.reduce((end, s) => (s.end > end ? s.end : end), "")
/** The moment the last session ends, San Antonio time: what the homepage and calendar stop pointing at DreamTech by. */
export const DREAMTECH_OVER = new Date(`${last.date}T${lastEnd}:00-06:00`)
export const DREAMTECH_BEGINS = new Date(`${DREAMTECH_DAYS[0].date}T${DREAMTECH_DAYS[0].sessions[0].start}:00-06:00`)
export const DREAMTECH_COUNT = DREAMTECH_DAYS.reduce((n, d) => n + d.sessions.length, 0)

/**
 * A day of DreamTech as one entry, for the lists with room for a few events: the Monday Discord post and the week's
 * graphic. DreamTech has up to ten sessions a day; one line each filled both and pushed the groups' own events off.
 * `fold` turns a day's sessions, soonest first, into the entry that takes the first one's place.
 */
export function foldDreamtech<T>(events: T[], rsvpUrl: (e: T) => string | null | undefined, fold: (first: T, day: { count: number; theme: string; href: string }) => T): T[] {
  // Geekdom's sessions only: an event at another venue keeps its own entry, or it would be listed at the wrong place.
  const dayOf = (e: T) => {
    const s = dreamtechSession(rsvpUrl(e))
    return s && !s.at ? s.day : null
  }
  const byDay = new Map<string, number>()
  for (const e of events) {
    const key = dayOf(e)?.key
    if (key) byDay.set(key, (byDay.get(key) ?? 0) + 1)
  }
  const seen = new Set<string>()
  return events.flatMap((e) => {
    const day = dayOf(e)
    if (!day) return [e]
    if (seen.has(day.key)) return []
    seen.add(day.key)
    const count = byDay.get(day.key)!
    return count === 1 ? [e] : [fold(e, { count, theme: day.theme, href: `${DREAMTECH_PATH}#${day.key}` })]
  })
}
