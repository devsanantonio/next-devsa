import type { Conference } from "@/data/conferences"
import { getEventBrand } from "@/lib/event-brands"

/**
 * The parts a conference page is built from, as three independent sections.
 *
 * This was one component rendering a reel, the lineup and a room photo in a
 * fixed order. That held exactly as long as every page wanted the same
 * arrangement, which lasted about a day — the reels then came off all three
 * pages and the photograph took their place.
 *
 * A single component could only have served that by growing boolean props
 * that reorder its own children, which is the shape a component takes just
 * before it becomes unmaintainable.
 *
 * So the page composes instead. Each section knows how to render itself and
 * nothing about what sits above it, which is the same split argued for when
 * deciding what to port from next-sasw: primitives travel, page compositions
 * do not.
 */

function accentOf(conference: Conference) {
  return getEventBrand(conference.brand)?.accent ?? conference.accent ?? "#ffffff"
}

/**
 * The afternoon, as it ran.
 *
 * Its intro line carries the edition's facts (December 2026): which edition, the date, the hours, the room and
 * what was on, e.g. "The second edition: six talks and Python Jeopardy on October 2, 2026,
 * from 1:00 to 6:00 PM at Geekdom, on the 3rd floor of the Rand." That replaced a row of four large facts above the lineup (ConferenceFacts),
 * which repeated the date this line already gave. `edition` and `summary` come from each page, which knows how
 * to count its own sessions (a village or a game show is not a talk).
 */
export function ConferenceLineup({
  conference,
  edition,
  summary,
}: {
  conference: Conference
  /** "first", "second" … */
  edition?: string
  /** What was on, e.g. "7 talks and a lockpicking village". */
  summary?: string
}) {
  const { sessions, name, lastRun, timeLabel, venue, venueDetail } = conference
  if (!sessions || sessions.length === 0) return null
  const accent = accentOf(conference)

  return (
    <section className="page-shell pb-16 md:pb-24">
      <div id="lineup" className="max-w-3xl scroll-mt-20">
        <h2 className="font-sans text-2xl md:text-3xl font-black tracking-[-0.02em] text-white">
          The afternoon
        </h2>
        <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-white/60">
          {intro({ name, lastRun, timeLabel, venue, venueDetail, edition, summary })}
        </p>

        <ul className="mt-8 divide-y divide-white/10 border-t border-white/10">
          {sessions.map((session) => (
            <li
              key={`${session.time}-${session.title}`}
              className="grid gap-1 py-4 sm:grid-cols-[7.5rem_1fr] sm:gap-5"
            >
              {/* Tabular figures so the times form a column rather than a
                  ragged edge — the list is read down the clock. */}
              <span
                className="font-mono text-xs tabular-nums tracking-wide sm:pt-1"
                style={{ color: accent }}
              >
                {session.time}
              </span>
              <div className="min-w-0">
                <p className="text-base font-medium leading-snug text-white">
                  {session.title}
                </p>
                {session.people && (
                  <p className="mt-1 text-sm leading-relaxed text-white/50">
                    {session.people}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]

/**
 * The afternoon's intro as one sentence that reads aloud, e.g. "The first edition: nine sessions on September 28,
 * 2026, from 1:00 to 6:00 PM at Geekdom, on the 3rd floor of the Rand." Counts are words (to twelve), the
 * hours run "from … to …", and "The Rand, 3rd Floor" reads as a place. Any piece the data lacks drops out.
 */
function intro({
  name,
  lastRun,
  timeLabel,
  venue,
  venueDetail,
  edition,
  summary,
}: {
  name: string
  lastRun?: string
  timeLabel?: string
  venue?: string
  venueDetail?: string
  edition?: string
  summary?: string
}) {
  const what = summary?.replace(/^\d+/, (n) => WORDS[Number(n)] ?? n)
  const [from, to] = (timeLabel ?? "").split(/\s*[–-]\s*/)
  const hours = from && to ? `from ${from} to ${to}` : timeLabel
  const room = venueDetail?.split("—")[0].trim()
  const floor = room?.match(/^(?:The )?(.+?),\s*(\w+) Floor$/i)
  const place = floor ? `on the ${floor[2]} floor of the ${floor[1]}` : room
  const where = venue ? `at ${venue}${place ? `, ${place}` : ""}` : ""
  const when = [lastRun && `on ${lastRun}`, hours].filter(Boolean).join(", ")
  const body = [what, when, where].filter(Boolean).join(" ")
  return `${edition ? `The ${edition} edition` : name}: ${body}.`
}
