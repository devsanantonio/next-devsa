"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, CalendarPlus, ChevronDown, MapPin } from "lucide-react"
import { track } from "@vercel/analytics"
import { montserrat } from "@/components/dreamtech/font"
import { TONES, display } from "@/components/dreamtech/tones"
import { ShareImageMenu } from "@/components/events/share-image-menu"
import { DREAMTECH_PATH } from "@/data/dreamtech/2027"
import { DREAMTECH_DAYS, clock, meridiem, sessionUrl, type DreamTechDay, type DreamTechSession, type dreamtechSession } from "@/data/dreamtech/schedule-2027"
import { buildCalendarLinks, downloadIcs, type getEventStatus } from "@/lib/event-display"

/**
 * A DreamTech session in the community calendar, in the look of its banner on dreamweek.org: the bars, the banner's own
 * headline and blue line, and the day's color from the schedule, with no speaker photos (Jesse, 2026-12-30). It replaced a plain
 * card with the poster shrunk beside it, whose type was too small to read and repeated the title.
 *
 * Three things to do, the same three as every card. View Details goes to the session's listing on dreamweek.org, where
 * the RSVP is. Share is the session's 4:5 poster, with a link to its page here. Calendar notes link to the listing.
 */
export function DreamtechCard({ event, session: s, status, nextUp }: {
  event: { id: string; title: string; slug?: string; date: string; endTime?: string; location: string; description: string }
  session: NonNullable<ReturnType<typeof dreamtechSession>>
  status: ReturnType<typeof getEventStatus>
  nextUp: boolean
}) {
  const tone = TONES[DREAMTECH_DAYS.findIndex((d) => d.key === s.day.key) % 3]
  const listing = sessionUrl(s)
  const forCalendar = { ...event, url: listing }
  const link = { href: listing, target: "_blank", rel: "noopener noreferrer", onClick: () => track("dreamtech_rsvp", { session: s.slug, from: "calendar" }) }
  const badge = status === "happening" ? "Happening now" : status === "ended" ? "Ended" : nextUp ? "Next up" : null
  const quiet = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-2.5 py-1.5 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/10"
  const from = `${clock(s.start)}${meridiem(s.start) === meridiem(s.end) ? "" : ` ${meridiem(s.start)}`}`

  return (
    <article
      data-bg-type="dark"
      className={`${montserrat.variable} group relative overflow-hidden rounded-xl bg-[#14141e] p-5 text-white transition-shadow duration-200 hover:shadow-lg sm:p-6 sm:pl-24`}
    >
      {/* DreamWeek San Antonio's bars: one corner on a phone, the left edge from sm */}
      <Image aria-hidden src="/dreamtech/poster/tr.png" alt="" width={480} height={572} className="pointer-events-none absolute right-0 top-0 w-14 sm:hidden" />
      <Image aria-hidden src="/dreamtech/poster/tl.png" alt="" width={480} height={572} className="pointer-events-none absolute left-0 top-0 hidden w-20 sm:block" />
      <Image aria-hidden src="/dreamtech/poster/bl.png" alt="" width={480} height={513} className="pointer-events-none absolute bottom-0 left-0 hidden w-20 sm:block" />

      <div className="relative flex flex-col gap-5 xl:flex-row xl:gap-6">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pr-12 text-[15px] font-semibold tabular-nums sm:pr-0">
            <time dateTime={event.date} className={tone.text}>{from} – {clock(s.end)} {meridiem(s.end)}</time>
            {badge && <span className="text-white">{badge}</span>}
          </p>
          <h3 className={`${display} mt-2.5 text-balance text-[1.7rem] leading-[0.95] sm:text-[2rem]`}>
            <a {...link} title={event.title} className="decoration-[3px] underline-offset-4 hover:underline">{/* Breaks between the headline's two phrases before it breaks inside one */}
              <span className="inline-block">{s.hook[0]}</span> <span className="inline-block">{s.hook[1]}</span>
            </a>
          </h3>
          <p className="mt-2.5 text-pretty text-base font-semibold leading-snug text-[#5ab0ea]">{s.sub}</p>
          <p className="mt-2 max-w-xl text-pretty text-[15px] leading-normal text-[#c7ccdb]">{s.line}</p>
          <p className="mt-2.5 flex items-center gap-1.5 text-sm text-[#c7ccdb]">
            <MapPin aria-hidden className="h-3.5 w-3.5 flex-none" /> {s.at?.name ?? "Geekdom, 3rd Floor"}
          </p>
        </div>

        {/* As on every other card: the calendar pair, then Share and View Details; a rail on the right from xl. */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 xl:w-52 xl:flex-none xl:flex-col-reverse xl:flex-nowrap xl:items-stretch xl:justify-end xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
          {status === "ended" ? <span /> : (
            <div className="flex items-center gap-1.5">
              <span className="mr-0.5 text-[13px] text-[#c7ccdb]">Add to</span>
              <a href={buildCalendarLinks(forCalendar).googleUrl} target="_blank" rel="noopener noreferrer" className={quiet} aria-label="Add to Google Calendar">Google</a>
              <button type="button" onClick={() => downloadIcs(forCalendar)} className={quiet} title="Download .ics for Apple Calendar or Outlook">
                <CalendarPlus aria-hidden className="h-3.5 w-3.5" /> .ics
              </button>
            </div>
          )}
          <div className="flex w-full items-stretch gap-2 sm:w-auto xl:w-full xl:flex-col-reverse">
            {event.slug && (
              <ShareImageMenu
                slug={event.slug}
                title={event.title}
                text={event.title}
                url={`https://www.devsa.community/events/${event.slug}`}
                tone="dark"
                showCopyLink
                className="shrink-0 xl:w-full"
                buttonClassName="h-full justify-center px-3 text-[13px] xl:w-full xl:py-2"
              />
            )}
            <a {...link} className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-[15px] font-bold transition-opacity hover:opacity-90 ${tone.fill}`}>
              View Details <ArrowUpRight aria-hidden className="h-4 w-4" />
              <span className="sr-only">and RSVP on dreamweek.org, opens in a new tab</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

/**
 * A whole day of DreamTech in the calendar, closed until someone opens it. Fifty-three session cards in a row made the
 * calendar one endless scroll and buried the other groups' events (Jesse, 2026-12-30), so a day with two or more
 * sessions at Geekdom is this one card, and its button opens the sessions' own cards under it. `sessions` is what is
 * left of the day: the calendar drops each session as it ends.
 */
export function DreamtechDayCard({ day, sessions, happening, open, onToggle }: {
  day: DreamTechDay
  sessions: DreamTechSession[]
  happening: boolean
  open: boolean
  onToggle: () => void
}) {
  const tone = TONES[DREAMTECH_DAYS.findIndex((d) => d.key === day.key) % 3]
  const end = sessions.reduce((latest, s) => (s.end > latest ? s.end : latest), "")
  return (
    <article data-bg-type="dark" className={`${montserrat.variable} relative overflow-hidden rounded-xl bg-[#14141e] p-5 text-white sm:p-6 sm:pl-24`}>
      <Image aria-hidden src="/dreamtech/poster/tr.png" alt="" width={480} height={572} className="pointer-events-none absolute right-0 top-0 w-14 sm:hidden" />
      <Image aria-hidden src="/dreamtech/poster/tl.png" alt="" width={480} height={572} className="pointer-events-none absolute left-0 top-0 hidden w-20 sm:block" />
      <Image aria-hidden src="/dreamtech/poster/bl.png" alt="" width={480} height={513} className="pointer-events-none absolute bottom-0 left-0 hidden w-20 sm:block" />
      <div className="relative">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pr-12 text-[15px] font-semibold tabular-nums sm:pr-0">
          <span className={tone.text}>{clock(sessions[0].start)} {meridiem(sessions[0].start)} – {clock(end)} {meridiem(end)}</span>
          {happening && <span>Happening now</span>}
        </p>
        <h3 className={`${display} mt-2.5 text-balance text-[1.9rem] leading-[0.95] sm:text-[2.4rem]`}>{day.hook}</h3>
        <p className="mt-2.5 text-pretty text-base font-semibold leading-snug text-[#5ab0ea]">DreamTech: {day.theme}</p>
        <p className="mt-2.5 flex items-center gap-1.5 text-sm text-[#c7ccdb]">
          <MapPin aria-hidden className="h-3.5 w-3.5 flex-none" /> Geekdom, 3rd Floor
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            aria-expanded={open}
            onClick={onToggle}
            className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-[15px] font-bold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto ${tone.fill}`}
          >
            {open ? "Hide the sessions" : `Show ${sessions.length} sessions`}
            <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          <Link href={`${DREAMTECH_PATH}#${day.key}`} className="py-1 text-[15px] font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white">
            Full schedule
          </Link>
        </div>
      </div>
    </article>
  )
}
