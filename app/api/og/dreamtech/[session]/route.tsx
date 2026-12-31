import { DREAMTECH_DAYS, clock, dreamtechSession, meridiem, sessionUrl } from "@/data/dreamtech/schedule-2027"
import { dreamtechImage } from "@/lib/og-dreamtech"

export const runtime = "nodejs"

/**
 * DreamTech posters (1080x1350) that don't come from a calendar event: /api/og/dreamtech/series is the whole program's,
 * on the homepage; any other name is a session's, by its dreamweek.org address, from data/dreamtech/schedule-2027.ts.
 * An event on the calendar draws its own at /api/og/event/[slug]/social, from its own record.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ session: string }> }) {
  const { session } = await params
  if (session === "series") {
    return dreamtechImage(
      { hook: ["Technology", "for people."], sub: "Ten free days of talks, workshops and build nights", date: "January 16–29", time: "", place: "Downtown San Antonio", devsa: true, geekdom: true, hosts: [] },
      "poster",
      "dreamtech-2027",
    )
  }
  const s = dreamtechSession(sessionUrl({ slug: session }))
  if (!s) return new Response("Session not found", { status: 404 })
  const day = DREAMTECH_DAYS.find((d) => d.key === s.day.key)!
  const from = `${clock(s.start)}${meridiem(s.start) === meridiem(s.end) ? "" : ` ${meridiem(s.start)}`}`
  return dreamtechImage(
    { hook: s.hook, sub: s.sub, date: `${day.weekday}, January ${day.day}`, time: `${from} – ${clock(s.end)} ${meridiem(s.end)}`, place: s.at?.name ?? "Geekdom, 3rd Floor", devsa: !s.host, geekdom: !s.at, hosts: [] },
    "poster",
    `dreamtech-${session}`,
  )
}
