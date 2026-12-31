"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { ShareImageMenu } from "@/components/events/share-image-menu"
import { topicFilters, type TopicFilter } from "@/lib/community-topics"
import { CommunityNetwork } from "@/components/community-network"
import { getEventStatus } from "@/lib/event-display"
import { DREAMTECH_DAYS, dreamtechSession } from "@/data/dreamtech/schedule-2027"
import { DREAMTECH_PATH } from "@/data/dreamtech/2027"
import { DREAMTECH_COUNT, DREAMTECH_OVER, dayHours, dayIsOver, dayPlace, dreamtechDay } from "@/lib/dreamtech-event"
import { useMinute } from "@/components/dreamtech/clock"
import { TONES } from "@/components/dreamtech/tones"

/**
 * The homepage's own sections, in the order of what DEVSA is and does (November 2026):
 *
 *   1 the bridge: the hero, what's coming up on the calendar, Stay Connected, what DEVSA is, the directory
 *   2 the conferences DEVSA runs, as cards with their 2027 month
 *   4 ways in: talk, volunteer, organize, build, and the code of conduct
 *   5 localhost:210, one line
 *
 * No eyebrows and no pill switchers on this page (Jesse, November 2026): each section opens on its h2.
 *   and a short close
 *
 * (3, the channels, is StayConnected, moved here from Building Together.) /about writes the same order out as
 * text; this page shows it. What the homepage used to carry at length, how DEVSA works and the partner grid,
 * is Building Together's, and the founder's quote and the recap video moved to /about.
 *
 * Label colours on white are the darker brand shades (#007f78, #d1305c, #b45309, #8a6d00): the bright ones
 * measure 2.5 to 3.7:1 there, under the 4.5 small text needs.
 */

const h2 = "text-balance font-sans leading-[0.95] font-semibold tracking-[-0.03em] text-4xl md:text-5xl lg:text-6xl xl:text-7xl"

interface UpcomingEvent {
  id: string
  slug: string
  title: string
  date: string
  endTime?: string
  location: string
  description: string
  url?: string
  venue?: string
  communityName?: string
  externalRsvpUrl?: string | null
}

const TZ = "America/Chicago"
const SITE = "https://www.devsa.community"

function when(iso: string) {
  const d = new Date(iso)
  const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: TZ })
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ })
  return `${day} · ${time}`
}

/** A calendar day in San Antonio, as a number that subtracts: days since the epoch. */
function sanAntonioDay(d: Date) {
  const [y, m, day] = d.toLocaleDateString("en-CA", { timeZone: TZ }).split("-").map(Number)
  return Date.UTC(y, m - 1, day) / 86400000
}

/**
 * When, the way a person says it, but only where that is faster than a date: Today or Tonight (from 5 PM),
 * Tomorrow, the weekday name up to six days out (Saturday, never "This Saturday"), then the date (Wed, Dec 9).
 * "Next Wednesday" was here and went: people disagree on which Wednesday it means, and anyone planning a week out
 * wants the date they'll copy into a calendar. Worked out in San Antonio time, after the read, in the browser, so
 * the server and the client never disagree about "today".
 */
function relativeDay(iso: string, now = new Date()) {
  const d = new Date(iso)
  const diff = sanAntonioDay(d) - sanAntonioDay(now)
  const hour = Number(d.toLocaleTimeString("en-US", { hour: "numeric", hour12: false, timeZone: TZ }))
  if (diff <= 0) return hour >= 17 ? "Tonight" : "Today"
  if (diff === 1) return "Tomorrow"
  if (diff < 7) return d.toLocaleDateString("en-US", { weekday: "long", timeZone: TZ })
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: TZ })
}

const DREAMTECH_POSTER = "/api/og/dreamtech/series"
const poster = (slug: string) => `/api/og/event/${slug}/social`
const posterAlt = (e: UpcomingEvent) =>
  `${e.title}, ${when(e.date)}${e.communityName ? `, hosted by ${e.communityName}` : ""}${e.venue ? `, at ${e.venue}` : ""}`

/**
 * Where to Be Next (November 2026): the calendar, put to work on the page, with the posters it generates as the
 * star. The next event leads, large, with two actions: the event page, and the events page's own share menu for
 * its poster (save it to Photos, or share image and link). Add-to-calendar was here too and made the section busy;
 * it lives on the event page. A line says what the
 * posters are, and tells organizers their events get one too. The rest of the coming events run in a rail you
 * can swipe.
 *
 * Live from /api/events, which already leaves out drafts and link-only events, so an admin's change shows on the
 * next load. The posters are the 1080x1350 graphics the events page shares (/api/og/event/[slug]/social),
 * rendered per request, so they are never stale. Plain <img>: the route already renders a PNG at its size.
 *
 * It was "Coming Up in San Antonio": four equal posters and nothing to do with them.
 */
export function ComingUp() {
  const [all, setAll] = useState<UpcomingEvent[] | null>(null)
  // The clock the section reads, ticking each minute (as the /events list does), so an event that is on now says
  // "Happening now", and one that has ended drops off and the next event takes the poster, without a reload.
  // In development, ?at=2027-01-20T09:00 shows the section as it will be then.
  const minute = useMinute()
  const [loaded] = useState(() => new Date())
  const now = minute ? new Date(minute) : loaded
  const rail = useRef<HTMLUListElement>(null)
  useEffect(() => {
    let live = true
    fetch("/api/events")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!live) return
        // Not yet over, by each event's own end time (lib/event-display.ts: two hours when none is given). It was
        // "started in the last three hours", so an 8-9 PM event still led at 9:08 PM, labelled as tonight.
        const list = ((d?.events ?? []) as UpcomingEvent[])
          .filter((e) => e.slug && getEventStatus(e) !== "ended")
          .sort((a, b) => +new Date(a.date) - +new Date(b.date))
        setAll(list)
      })
      .catch(() => live && setAll([]))
    return () => {
      live = false
    }
  }, [])

  // The row shows as many posters as fit its width, whole, and no more: no scrolling, no arrows. A poster is at
  // least TILE px wide; the count is worked out from the row's width and kept current as the window resizes.
  const TILE = 132
  const GAP = 16
  const [fit, setFit] = useState(4)
  useEffect(() => {
    const el = rail.current
    if (!el) return
    const measure = () => setFit(Math.max(2, Math.floor((el.clientWidth + GAP) / (TILE + GAP))))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [all])

  const events = all === null ? null : all.filter((e) => getEventStatus(e, now) !== "ended")
  const next = events?.[0]
  const nextLive = next ? getEventStatus(next, now) === "happening" : false
  /*
   * Until DreamTech ends (January 29, 2027), its poster leads instead of the next event, and leads to its schedule; the
   * row is every other group's events, from the soonest, since its fifty-odd sessions would fill it for two weeks
   * (Jesse, 2026-12-30). From January 16 the lead is the day itself: today's poster until its last session ends, then
   * the next day's. The served page can't know the day, so it shows the program's. When the last session ends, the next event takes the poster back by itself.
   */
  const dreamtech = now < DREAMTECH_OVER
  // While DreamTech leads, one grid: five posters under ten days, so every poster sits under exactly two of them, and
  // two under five on a phone. The first version had solid color tiles over six small posters, and nothing lined up:
  // "too busy", "more scattered" (Jesse, 2026-12-30).
  const shown = dreamtech ? 5 : fit
  const rest = dreamtech ? (events ?? []).filter((e) => !dreamtechSession(e.externalRsvpUrl)) : (events ?? []).slice(1)
  const day = minute && dreamtech ? dreamtechDay(now) : null
  const away = day ? sanAntonioDay(new Date(`${day.date}T12:00:00-06:00`)) - sanAntonioDay(now) : 0
  const lead = day
    ? {
        href: `${DREAMTECH_PATH}#${day.key}`,
        src: `/api/og/dreamtech/${day.key}`,
        alt: `DreamTech at DreamWeek San Antonio, ${day.weekday}, January ${day.day}: ${day.hook} ${day.theme}, ${dayHours(day)}, ${dayPlace(day)}`,
        title: `DreamTech: ${day.theme}`,
        line: `${day.sessions.length} free session${day.sessions.length === 1 ? "" : "s"} at ${dayPlace(day)}, part of DreamWeek San Antonio`,
        action: `See ${away === 0 ? "today" : away === 1 ? "tomorrow" : day.weekday}’s session${day.sessions.length === 1 ? "" : "s"}`,
        slug: `dreamtech-2027-${day.key}`,
        image: `/api/og/dreamtech/${day.key}`,
        text: `DreamTech at DreamWeek San Antonio, ${day.weekday}, January ${day.day}`,
      }
    : dreamtech
    ? {
        href: DREAMTECH_PATH,
        src: DREAMTECH_POSTER,
        alt: "DreamTech at DreamWeek San Antonio, powered by DEVSA: ten free days of talks, workshops and build nights, January 16–29",
        title: "DreamTech at DreamWeek San Antonio",
        line: `${DREAMTECH_COUNT} free talks, workshops and build nights downtown, powered by DEVSA`,
        action: "See the schedule",
        slug: "dreamtech-2027",
        image: DREAMTECH_POSTER,
        text: "DreamTech at DreamWeek San Antonio, January 16–29",
      }
    : next
      ? {
          href: `/events/${next.slug}`,
          src: poster(next.slug),
          alt: posterAlt(next),
          title: next.title,
          line: [next.communityName, next.venue].filter(Boolean).join(" · "),
          action: "Details & RSVP",
          slug: next.slug,
          image: undefined,
          text: `${next.title}, ${when(next.date)}`,
        }
      : null
  const empty = !lead && events !== null

  return (
    // One screen from lg: at least the window below the 48px navbar, its content centred, so the next section
    // starts below the fold. The poster grows with the window (to 720px on a large monitor), so a tall screen
    // gives its space to the poster rather than to empty margins. Phones scroll as they are.
    <section className={`flex flex-col justify-center bg-white py-12 lg:min-h-[calc(100svh-48px)] ${dreamtech ? "lg:[@media(max-height:830px)]:py-7" : ""}`} data-bg-type="light">
      <div className="page-shell w-full">
        {/* The title alone, like every other section's. The way to the full calendar is a text link beside the
            rail, where the posters run out; the hero and the navbar already carry the Community Calendar button. */}
        <h2 className={`${h2} text-gray-900`}>
          Where to Be <span className="font-serif font-normal text-gray-500">Next</span>.
        </h2>

        {/* One screen from lg: the next event's poster on the left, as tall as the window allows once the navbar,
            the heading and the padding are taken out (never over 560px), and on the right its details with the
            rest of the calendar as a rail under them. Measured to fit a 13" MacBook Air's browser window
            (1440x790 and up) without scrolling. Stacked below lg. */}
        {!empty && (
          <div className="@container">
          <div className={`mt-8 grid gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-12 ${dreamtech ? "lg:[@media(max-height:830px)]:mt-6" : ""}`}>
            {lead ? (
              // DreamTech's poster ends level with the row beside it on every screen (Jesse, 2026-12-30: right on a large
              // monitor, short on a MacBook Air, where it followed the window's height). Its width is worked out from
              // the section's, so that 4:5 comes to the height of that column; it grows on a tall window, and when a
              // long title makes the column taller the poster stretches to match, trimming a little off its sides.
              <Link href={lead.href} className={`mx-auto block w-full max-w-[15rem] rounded-2xl sm:max-w-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00b2a9] lg:mx-0 lg:max-w-none ${dreamtech ? "lg:relative lg:w-[max(calc(212px+16.67cqw),min(calc((100vh-260px)*0.8),464px))]" : "lg:w-auto"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lead.src}
                  alt={lead.alt}
                  width={1080}
                  height={1350}
                  className={`aspect-4/5 w-full rounded-2xl bg-neutral-900 object-cover ring-1 ring-black/5 ${dreamtech ? "lg:absolute lg:inset-0 lg:aspect-auto lg:h-full" : "lg:w-auto -rotate-1 shadow-[0_24px_50px_-12px_rgba(0,0,0,.45)] motion-reduce:rotate-0 lg:h-[min(calc(100vh-260px),720px)]"}`}
                />
                {/* holds the poster's own height on a tall window, where it is the taller side */}
                {dreamtech && <span aria-hidden className="hidden aspect-4/5 w-full lg:block" />}
              </Link>
            ) : (
              <div aria-hidden className="mx-auto aspect-4/5 w-full max-w-[15rem] sm:max-w-xs animate-pulse rounded-2xl bg-gray-100 lg:mx-0 lg:h-[min(calc(100vh-260px),720px)] lg:w-auto" />
            )}

            <div className="flex min-w-0 flex-col justify-between gap-6">
              {lead ? (
                <div>
                  {dreamtech ? (
                    <p className="text-lg font-semibold text-[#d1305c] md:text-xl">
                      {day ? `${away === 0 ? "Today" : away === 1 ? "Tomorrow" : `${day.weekday}, January ${day.day}`} · ${dayHours(day)}` : "January 16–29"}
                    </p>
                  ) : next && nextLive ? (
                    // On now: a pulsing dot, as the /events list marks it, and when it ends.
                    <p className="flex items-center gap-2 text-lg font-semibold text-[#d1305c] md:text-xl">
                      <span aria-hidden className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef426f] opacity-60 motion-reduce:hidden" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#ef426f]" />
                      </span>
                      Happening now
                      {next.endTime && new Date(next.endTime) > new Date(next.date)
                        ? ` · until ${new Date(next.endTime).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ })}`
                        : ""}
                    </p>
                  ) : next && (
                    <p className="text-lg font-semibold text-[#d1305c] md:text-xl">
                      {relativeDay(next.date, now)} · {new Date(next.date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ })}
                    </p>
                  )}
                  <h3 className="mt-1.5 text-balance text-3xl font-semibold leading-tight tracking-[-0.02em] text-gray-900 xl:text-4xl">
                    {/* At most two lines, so no title can push the section past one screen; the full title is on
                        the poster beside it, in the tooltip, and on the event page. */}
                    <Link href={lead.href} title={lead.title} className={`${dreamtech ? "" : "line-clamp-2 "}decoration-2 underline-offset-[6px] hover:underline`}>
                      {lead.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-base text-gray-600">
                    {lead.line}
                  </p>

                  {/* Two actions, not four: the event, and its poster. Add-to-calendar lives on the event page. */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      href={lead.href}
                      className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-800"
                    >
                      {lead.action} <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <ShareImageMenu
                      key={lead.slug}
                      slug={lead.slug}
                      image={lead.image}
                      title={lead.title}
                      text={lead.text}
                      url={`${SITE}${lead.href}`}
                      size="md"
                      label="Share the poster"
                      showCopyLink
                    />
                  </div>
                  {/* For organizers: what posting here gives them, in one line. All three run today: RSVPs and
                      the waitlist in /api/rsvp, check-in at the door in the admin (components/admin/checkin-door.tsx).
                      Left out while DreamTech leads, when the section already has its days to show. */}
                  {!dreamtech && (
                  <p className="mt-4 text-sm text-gray-600">
                    <Link href="/organizers" className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
                      Run a group?
                    </Link>{" "}
                    Post your event and get RSVPs, a waitlist and check-in at the door.
                  </p>
                  )}
                </div>
              ) : (
                <div aria-hidden className="space-y-4">
                  <div className="h-7 w-48 animate-pulse rounded bg-gray-100" />
                  <div className="h-12 w-full animate-pulse rounded bg-gray-100" />
                  <div className="h-6 w-64 animate-pulse rounded bg-gray-100" />
                </div>
              )}

              {/* DreamTech's ten days, each the way to its own sessions: a rule in the day's color over plain type. A
                  day that is over goes gray. */}
              {dreamtech && (
                <nav aria-label="DreamTech, day by day" className="grid grid-cols-5 gap-x-4 gap-y-5 sm:grid-cols-10">
                  {DREAMTECH_DAYS.map((d, i) => {
                    const over = dayIsOver(d, now)
                    return (
                      <Link
                        key={d.key}
                        href={`${DREAMTECH_PATH}#${d.key}`}
                        aria-label={`${d.weekday}, January ${d.day}: ${d.theme}${over ? " (over)" : ""}`}
                        title={d.theme}
                        className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00b2a9]"
                      >
                        <span aria-hidden className={`block h-1 rounded-full ${over ? "bg-gray-200" : TONES[i % 3].fill}`} />
                        <span className="mt-2.5 block text-sm leading-none text-gray-600">{away === 0 && d.key === day?.key ? "Today" : d.weekday.slice(0, 3)}</span>
                        <span className={`mt-1.5 block text-2xl font-semibold leading-none tracking-[-0.02em] tabular-nums decoration-2 underline-offset-4 group-hover:underline ${over ? "text-gray-500" : "text-gray-900"}`}>{d.day}</span>
                      </Link>
                    )
                  })}
                </nav>
              )}

              {/* The rest: one row of as many posters as fit, then "All events" for everything after. */}
              {rest.length > 0 && (
                <div className="min-w-0">
                  <div className="flex items-end justify-between gap-4">
                    <h3 className="text-xl font-semibold tracking-[-0.02em] text-gray-900 md:text-2xl">
                      {dreamtech ? "Also" : "After that"} <span className="font-serif font-normal text-gray-500">on the calendar</span>
                    </h3>
                    <div className="flex items-center gap-4">
                      <Link href="/events" className="inline-flex items-center gap-1 text-sm font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
                        All events <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                  <ul
                    ref={rail}
                    className={`mt-3 grid gap-4 ${dreamtech ? "grid-cols-2 sm:grid-cols-5" : ""}`}
                    style={dreamtech ? undefined : { gridTemplateColumns: `repeat(${fit}, minmax(0, 1fr))` }}
                  >
                    {rest.slice(0, shown).map((e, i) => (
                      <li key={e.id} className={`min-w-0 ${dreamtech && i > 1 ? "hidden sm:block" : ""}`}>
                        <Link href={`/events/${e.slug}`} className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00b2a9]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={poster(e.slug)}
                            alt={posterAlt(e)}
                            width={1080}
                            height={1350}
                            loading="lazy"
                            decoding="async"
                            className="aspect-4/5 w-full rounded-xl bg-neutral-900 object-cover ring-1 ring-black/5"
                          />
                          <span className="mt-2 block text-sm font-semibold text-gray-900 underline-offset-4 group-hover:underline">
                            {relativeDay(e.date, now)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
          </div>
        )}
      </div>
    </section>
  )
}

/** Building Together's topic links, under the network graph, so the directory preview has a way into it. */
export function TopicLinks() {
  const [topics, setTopics] = useState<TopicFilter[]>([])
  useEffect(() => {
    let live = true
    fetch("/api/communities")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = (d?.communities ?? d) as { id: string; name: string; description?: string }[] | null
        if (live && Array.isArray(list)) setTopics(topicFilters(list.map((c) => ({ ...c, description: c.description ?? "" }))))
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  if (!topics.length) return null
  // A plain line of links, not chips: no pills on the homepage (November 2026).
  return (
    <p className="mt-4 text-sm leading-loose text-gray-600">
      Find a group:{" "}
      {topics.map((t, i) => (
        <span key={t.slug}>
          {i > 0 && <span aria-hidden className="text-gray-300"> · </span>}
          <Link
            href={`/buildingtogether/topics/${t.slug}`}
            className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900"
          >
            {t.label}
          </Link>
        </span>
      ))}
    </p>
  )
}

// In the order DEVSA wants people to take part (Jesse, November 2026): run a group (student orgs named, since
// student leaders are who the roundtable put first), give a talk, get involved, then sponsor. "Build with DEVSA"
// left the list: the localhost:210 strip below is that call now.
const WAYS: { t: string; href: string; external?: boolean }[] = [
  { t: "Run a group or student org", href: "/organizers" },
  { t: "Give a talk", href: "/give-a-talk" },
  { t: "Get involved", href: "/buildingtogether#get-involved" },
  // Not the donation form (sponsors pay for naming, donors give) and not /sponsor, which nothing links to (Jesse,
  // November 2026): the Work With Us form with "Sponsor a conference" chosen. Donate in the navbar keeps the form.
  { t: "Sponsor", href: "/buildingtogether?path=partner&way=conference#get-involved" },
]

/**
 * From Attendee to Builder (rebuilt November 2026): the community network is the star. It takes the right of the
 * screen at the full height the section allows (it draws at 4:3), on white (CommunityNetwork tone="light"), every
 * group on the calendar, each linking to its page. On the left, set from the left like every other section: the
 * title, one line, the four ways in as a short list of names, and the Code of Conduct in small type.
 *
 * It was busy (four rows each with a sentence, and nine topic links under the network), then the network shrank
 * when it was stacked between the title and a row of links. Beside the words it gets the whole height.
 */
export function WaysIn() {
  return (
    <section className="flex flex-col justify-center bg-white py-16 md:py-20 lg:min-h-[calc(100svh-48px)] lg:py-8" data-bg-type="light">
      <div className="page-shell grid w-full gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-10">
        <div>
          <h2 className={`${h2} text-gray-900`}>
            From Attendee to <span className="font-serif font-normal text-gray-500">Builder</span>.
          </h2>
          <p className="mt-5 max-w-md text-pretty text-lg leading-relaxed text-gray-600 md:text-xl">
            The groups in this network run on students, speakers, volunteers and organizers. Pick your way in.
          </p>
          <ul className="mt-8 border-t border-gray-200">
            {WAYS.map((w) => (
              <li key={w.t} className="border-b border-gray-200">
                <Link
                  href={w.href}
                  {...(w.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center justify-between gap-4 py-3.5 text-lg font-semibold text-gray-900 md:text-xl"
                >
                  <span className="underline-offset-4 group-hover:underline">{w.t}</span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-gray-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gray-900" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-gray-600">
            Every room runs on the{" "}
            <Link href="/code-of-conduct" className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
              Code of Conduct
            </Link>
            .
          </p>
        </div>

        {/* The network at the full height the section allows. */}
        <div className="w-full lg:ml-auto lg:w-[min(100%,calc((100svh-120px)*1.33))]">
          <CommunityNetwork tone="light" className="w-full" />
        </div>
      </div>
    </section>
  )
}

/**
 * Build with DEVSA, as one line (November 2026): localhost:210, DEVSA's experiments with San Antonio's open data,
 * open source on GitHub. It took the "Build with DEVSA" link's place in the ways in above, and stays last on purpose.
 */
export function LocalhostStrip() {
  return (
    <section className="bg-[#121212]" data-bg-type="dark">
      {/* A call, not a divider: taller, the name larger, the line in full white. */}
      <Link href="/localhost" className="group page-shell flex flex-col items-start gap-x-8 gap-y-4 py-12 md:flex-row md:items-center md:justify-between md:py-14">
        <span className="font-mono text-2xl text-white md:text-3xl">
          localhost<span className="text-[#ff8200]">:210</span>
        </span>
        <span className="flex-1 text-base text-white/75 md:text-lg">
          <strong className="font-semibold text-white">Build with DEVSA.</strong> Experiments with San Antonio&apos;s open
          data, open source on GitHub.
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition-colors group-hover:bg-gray-100">
          Start building <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </section>
  )
}

/**
 * The close: the question people search, answered with the calendar, over a full room facing a talk: the keynote at Access Granted, given by the president of BSides
 * San Antonio (public/photos/access-granted-keynote.webp, Access Granted 2026, from Jesse; the keynote, replaced December 2026 with IMG_0828, metadata stripped).
 * The speaker stands left of the headline, so the type sits over the room, not over him. Black and white under a dark wash, so the white type stays well clear of 4.5:1
 * wherever it lands. The origin story is /about's.
 */
export function HomeClose() {
  return (
    <section className="relative overflow-hidden bg-black" data-bg-type="dark">
      <Image src="/photos/access-granted-keynote.webp" alt="" aria-hidden fill sizes="100vw" className="object-cover object-center opacity-60 grayscale" />
      <div aria-hidden className="absolute inset-0 bg-black/60" />
      {/* Fades the photograph in from the localhost strip's ground (#121212) at the top, and into the footer's
          (neutral-950) at the bottom, so the close has no hard edge on either side. */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-[#121212] to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-b from-transparent to-neutral-950" />
      <div className="page-shell relative py-24 text-center md:py-36">
        <h2 className={`${h2} text-white`}>
          &ldquo;Where is the tech community <span className="font-serif font-normal text-white/70">in San Antonio</span>?&rdquo;
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/80">It&apos;s here, on one channel. DEVSA is that connection.</p>
        <Link
          href="/events"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
        >
          Community Calendar <ArrowUpRight className="h-4 w-4" />
        </Link>
        {/* The sign-off, borrowed from /follow: the logo's prompt and the one address to give anyone, the same
            one DEVSA TV's host says on air. Still, on purpose: the homepage keeps its motion low. */}
        <Link href="/follow" className="group mx-auto mt-10 flex w-fit items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/follow/prompt-still.webp" alt="" aria-hidden className="w-10 rotate-3" />
          <span className="font-mono text-base text-white/80 underline decoration-white/25 underline-offset-4 transition-colors group-hover:text-white group-hover:decoration-white">
            devsa.community<span className="text-[#ef426f]">/follow</span>
          </span>
        </Link>
      </div>
    </section>
  )
}
