import { DREAMTECH_DAYS, clock, dreamtechSession, meridiem, sessionUrl } from "@/data/dreamtech/schedule-2027"
import { dreamtechImage } from "@/lib/og-dreamtech"
import { dayHours, dayPlace } from "@/lib/dreamtech-event"

export const runtime = "nodejs"

/**
 * DreamTech posters (1080x1350) that don't come from a calendar event: /api/og/dreamtech/series is the whole program's,
 * on the homepage; a day's key (jan-20) is that day's, which the homepage shows once DreamTech begins; any other name is a session's, by its dreamweek.org address, from data/dreamtech/schedule-2027.ts.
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
  const whole = DREAMTECH_DAYS.find((d) => d.key === session)
  if (whole) {
    // Keep a headline of two sentences on two lines; otherwise setHook finds the best break.
    const words = whole.hook.split(" ")
    const split = Math.max(1, words.slice(0, -1).findIndex((w) => w.endsWith(".")) + 1)
    return dreamtechImage(
      { hook: [words.slice(0, split).join(" "), words.slice(split).join(" ")], sub: whole.theme, date: `${whole.weekday}, January ${whole.day}`, time: dayHours(whole).replaceAll(":00", ""), place: dayPlace(whole), devsa: whole.sessions.some((x) => !x.host), geekdom: whole.sessions.some((x) => !x.at), hosts: [] },
      "poster",
      `dreamtech-2027-${session}`,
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
