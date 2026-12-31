"use client"

import { useState, useSyncExternalStore, type CSSProperties } from "react"
import { track } from "@vercel/analytics"
import { useMinute } from "@/components/dreamtech/clock"
import { Face, TONES, display, type Tone } from "@/components/dreamtech/tones"
import { DREAMTECH_ADDRESS, DREAMTECH_VENUE } from "@/data/dreamtech/2027"
import {
  DREAMTECH_DAYS,
  DREAMTECH_SCHEDULE_TOPICS,
  clock,
  meridiem,
  sessionUrl,
  type DreamTechDay,
  type DreamTechSession,
} from "@/data/dreamtech/schedule-2027"

/**
 * DreamTech, one day at a time. One control picks what the list shows: a day, or one topic across every day.
 * Each row is a link to that session's own page on dreamweek.org, where the RSVP is; nothing is registered here.
 *
 * Color carries the page down from the hero (Jesse, 2026-12-30: the first version went white-on-navy and "really
 * boring"). The days take turns with DreamWeek San Antonio's three colors; the chosen day's tab runs into a full-width
 * band of it with the day's headline. Speakers show only beside their own talk: a row of them in the band didn't flow,
 * since no two photos were shot alike (Jesse, 2026-12-30).
 *
 * It opens on the day in the address (#jan-26, so a day can be shared), then on today during the event, or the next
 * day with something on, then on the first full day. Every day is in the served HTML, hidden, so search engines
 * read the whole schedule.
 */

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb)
  return () => window.removeEventListener("hashchange", cb)
}
const hashDay = () => {
  const key = window.location.hash.slice(1)
  return DREAMTECH_DAYS.some((d) => d.key === key) ? key : ""
}
/** Before and after the event, the first full day: January 16 has one session, a thin first look at the program. */
const FIRST_LOOK = "jan-19"
/** Today, or the next day with something on, once the event has begun. */
const currentDay = (now: number) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(now)
  if (today < DREAMTECH_DAYS[0].date) return FIRST_LOOK
  return DREAMTECH_DAYS.find((d) => d.date >= today)?.key ?? FIRST_LOOK
}

const wrap = "mx-auto w-full max-w-6xl"

/** How the band arrives once someone changes the day: its color sweeps over the last one's, from the side they're
 *  heading to. Nothing moves on the first look. */
type Turn = { from: Tone; back: boolean } | null

function Band({ tone, title, line, places, turn }: { tone: Tone; title: string; line: string; places: string[]; turn: Turn }) {
  return (
    <div className={turn?.from.fill}>
      <div data-back={turn?.back} className={`px-(--gutter) py-12 md:py-16 ${tone.fill} ${turn ? "dt-sweep" : ""}`}>
        <div className={`${wrap} ${turn ? "dt-rise" : ""}`}>
          <h3 className={`${display} text-balance text-[clamp(2.9rem,8.6vw,7.5rem)] leading-[0.86] tracking-[-0.05em]`}>{title}</h3>
          <p className="mt-5 font-(family-name:--font-montserrat) text-xl font-extrabold md:text-3xl">{line}</p>
          {places.map((x) => <p key={x} className="mt-2 text-pretty text-lg font-semibold leading-snug md:text-xl">{x}</p>)}
        </div>
      </div>
    </div>
  )
}

/** Where a session stands right now. "Up next" is only ever today's: tomorrow's first talk isn't next to someone at 6 PM. */
type Status = "now" | "next" | "over" | null
const at = (d: DreamTechDay, t: string) => +new Date(`${d.date}T${t}:00-06:00`)
const statusOf = (d: DreamTechDay, s: DreamTechSession, now: number): Status => {
  if (!now) return null
  if (now >= at(d, s.end)) return "over"
  if (now >= at(d, s.start)) return "now"
  if (currentDay(now) !== d.key || new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(now) !== d.date) return null
  const next = d.sessions.find((x) => at(d, x.start) > now)
  return next?.start === s.start ? "next" : null
}

/** On hover the row lifts a shade, takes an edge in the day's color, and the RSVP becomes a solid button. The row never
 *  fills with the color: that swallowed the photo's own square of it (Jesse, 2026-12-30). */
function Row({ session: s, tone, status, i, turning }: { session: DreamTechSession; tone: Tone; status: Status; i: number; turning: boolean }) {
  const by = [s.people?.map((x) => x.name).join(" and "), s.org, s.host].filter(Boolean).join(", ")
  // finished talks step back, but stay readable: 5:1 at the least
  const faded = status === "over" ? "opacity-60" : ""
  const who = s.at ? `${by}, at ${s.at.name}` : by
  return (
    <li style={{ "--i": i } as CSSProperties} className={`px-(--gutter) transition-[background-color,box-shadow] hover:bg-[#1f2033] ${tone.edge} ${turning ? "dt-row" : ""}`}>
      <a
        href={sessionUrl(s)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("dreamtech_rsvp", { session: s.slug, from: "schedule" })}
        className={`group ${wrap} grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-5 gap-y-3 py-6 md:grid-cols-[10rem_minmax(0,1fr)_auto_7rem] md:items-center md:gap-x-8 ${focus}`}
      >
        <p className={`col-span-2 flex items-baseline gap-2 md:col-span-1 md:block ${faded}`}>
          <span className={`${display} text-4xl leading-none md:text-5xl ${tone.text}`}>{clock(s.start)}</span>
          <span className="text-base font-semibold md:mt-1.5 md:block">to {clock(s.end)} {meridiem(s.end)}</span>
        </p>
        <div className={faded}>
          {(status === "now" || status === "next") && (
            <p className={`mb-1.5 flex items-center gap-2 text-base font-bold ${tone.text}`}>
              {status === "now" && (
                <span aria-hidden className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-current" />
                </span>
              )}
              {status === "now" ? "Happening now" : "Up next"}
            </p>
          )}
          <p className="text-pretty text-xl font-bold leading-tight decoration-2 underline-offset-4 group-hover:underline md:text-2xl">{s.title}</p>
          {who && <p className="mt-2 text-pretty text-base font-semibold leading-snug md:text-lg">{who}</p>}
          <p className="mt-1.5 text-pretty text-base leading-snug text-[#c7ccdb] md:text-lg">{s.note ?? s.line}</p>
          <p className={`mt-3 text-base font-bold md:hidden ${status === "over" ? "" : tone.text}`} aria-hidden>{status === "over" ? "Ended" : <>RSVP &#8599;</>}</p>
        </div>
        <div className={`flex flex-col gap-2 md:flex-row ${faded}`}>
          {s.people?.map((x) => <Face key={x.name} person={x} tone={tone} />)}
        </div>
        <p className={`hidden rounded-lg py-2.5 text-center text-lg font-bold transition-colors md:block ${status === "over" ? "text-[#c7ccdb]" : `${tone.text} ${tone.rsvp}`}`}>
          {status === "over" ? "Ended" : <>RSVP <span aria-hidden>&#8599;</span></>}<span className="sr-only"> on dreamweek.org, opens in a new tab</span>
        </p>
      </a>
      {s.more && (
        <div className={`${wrap} -mt-2 pb-6 md:pl-[12rem]`}>
          <a href={s.more.url} target="_blank" rel="noopener noreferrer" className={`text-base font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white md:text-lg ${focus}`}>
            {s.more.label} <span aria-hidden>&#8599;</span>
          </a>
        </div>
      )}
    </li>
  )
}

const Rows = ({ day, sessions = day.sessions, tone, now, turning }: { day: DreamTechDay; sessions?: DreamTechSession[]; tone: Tone; now: number; turning: boolean }) => (
  <ul className="divide-y divide-white/15">
    {sessions.map((s, i) => <Row key={s.slug} session={s} tone={tone} status={statusOf(day, s, now)} i={i} turning={turning} />)}
  </ul>
)

const inTopic = (s: DreamTechSession, topic: string) => (s.topics as string[]).includes(topic) && !s.title.startsWith("Connections:")

/** Where these sessions are, each place once, in the order the day gets to them. It sits in the day's band, so it is
 *  always that day's own address (Jesse, 2026-12-30: a line over the days saying "unless a session says otherwise"
 *  read as fine print). */
const placesOf = (sessions: DreamTechSession[]) =>
  [...new Set(sessions.map((s) => s.at ? `${s.at.name}, ${s.at.street}` : `${DREAMTECH_VENUE.name}, ${DREAMTECH_ADDRESS}`))]

const dateLine = (d: DreamTechDay) => `${d.weekday}, January ${d.day}`

export function DreamTechSchedule() {
  const fromHash = useSyncExternalStore(onHash, hashDay, () => "")
  const now = useMinute()
  const today = now ? currentDay(now) : FIRST_LOOK
  const [topic, setTopic] = useState<string | null>(null)
  const day = fromHash || today

  const [turn, setTurn] = useState<Turn>(null)
  const picked = DREAMTECH_SCHEDULE_TOPICS.findIndex((t) => t.key === topic)
  const dayIndex = DREAMTECH_DAYS.findIndex((d) => d.key === day)
  const shown = TONES[(topic ? picked : dayIndex) % 3]

  const pickDay = (key: string) => {
    if (!topic && key === day) return
    setTurn({ from: shown, back: DREAMTECH_DAYS.findIndex((d) => d.key === key) < dayIndex })
    setTopic(null)
    // replace, not push: moving between days shouldn't fill the Back button. The store listens for hashchange, which
    // replaceState doesn't fire, so it is sent by hand.
    window.history.replaceState(window.history.state, "", `#${key}`)
    window.dispatchEvent(new HashChangeEvent("hashchange"))
  }

  const pickTopic = (key: string) => {
    setTurn({ from: shown, back: topic === key })
    setTopic(topic === key ? null : key)
  }

  return (
    <div>
      <div className="px-(--gutter)">
        <div role="group" aria-label="See one topic across every day" className={`${wrap} grid grid-cols-2 justify-items-start gap-x-6 gap-y-3 pb-10 text-base md:flex md:justify-center md:text-lg`}>
          <span className="col-span-2 py-1 text-[#c7ccdb]">Or see one topic:</span>
          {DREAMTECH_SCHEDULE_TOPICS.map((t, i) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={topic === t.key}
              onClick={() => pickTopic(t.key)}
              className={`cursor-pointer py-1 text-left font-bold underline decoration-2 underline-offset-8 transition-colors ${focus} ${topic === t.key ? TONES[i % 3].text : "text-white decoration-white/30 hover:decoration-white"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div role="group" aria-label="Choose a day" className="grid grid-cols-5 md:grid-cols-10">
        {DREAMTECH_DAYS.map((d, i) => {
          const on = !topic && d.key === day
          const tone = TONES[i % 3]
          return (
            <button
              key={d.key}
              type="button"
              aria-pressed={on}
              onClick={() => pickDay(d.key)}
              className={`cursor-pointer py-4 text-center transition-colors md:py-5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white ${on ? tone.fill : `bg-[#1f2033] ${tone.text} ${tone.hover}`}`}
            >
              <span className="block text-sm font-bold md:text-lg">{d.weekday.slice(0, 3)}<span className="hidden lg:inline">, Jan</span></span>
              <span className={`${display} mt-1 block text-4xl leading-none lg:text-6xl`}>{d.day}</span>
            </button>
          )
        })}
      </div>

      {DREAMTECH_DAYS.map((d, i) => (
        <div key={d.key} hidden={!!topic || d.key !== day}>
          <Band tone={TONES[i % 3]} title={d.hook} line={`${dateLine(d)}: ${d.theme}`} places={placesOf(d.sessions)} turn={turn} />
          <Rows day={d} tone={TONES[i % 3]} now={now} turning={!!turn} />
        </div>
      ))}

      {topic && (
        <div key={topic}>
          <Band tone={TONES[picked % 3]} title={`${DREAMTECH_SCHEDULE_TOPICS[picked].label}.`} line="January 16 to 29" places={placesOf(DREAMTECH_DAYS.flatMap((d) => d.sessions.filter((s) => inTopic(s, topic))))} turn={turn} />
          {DREAMTECH_DAYS.map((d, i) => ({ d, tone: TONES[i % 3], sessions: d.sessions.filter((s) => inTopic(s, topic)) }))
            .filter((x) => x.sessions.length > 0)
            .map(({ d, tone, sessions }) => (
              <div key={d.key}>
                <div className="bg-[#1f2033] px-(--gutter) py-5"><h3 className={`${wrap} ${display} text-2xl leading-none md:text-3xl ${tone.text}`}>{dateLine(d)}</h3></div>
                <Rows day={d} sessions={sessions} tone={tone} now={now} turning={!!turn} />
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
