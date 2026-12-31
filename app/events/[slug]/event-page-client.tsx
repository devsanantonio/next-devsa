"use client"
import { RSVP_STAGES } from "@/lib/rsvp-stage"
import { track } from "@vercel/analytics"
import { DiscordIcon } from "@/components/icons/social-icons"
import { dreamtechSession } from "@/data/dreamtech/schedule-2027"
import { DREAMTECH_PATH } from "@/data/dreamtech/2027"
import { ShareImageMenu } from "@/components/events/share-image-menu"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { type TechCommunity } from "@/data/communities"

import Image from "next/image"
import Link from "next/link"
import { EventDescription } from "@/components/events/event-description"
import { Calendar, ArrowLeft, ExternalLink, Globe, Loader2, Check, Link2 } from "lucide-react"
import { arrivalNoteRuns } from "@/lib/arrival-note"
import { httpUrl } from "@/lib/safe-url"
import {
  buildCalendarLinks,
  downloadIcs,
  formatFullDate,
  formatTime,
  formatZoneLabel,
  getEventStatus,
} from "@/lib/event-display"

// Social icons for share buttons
function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

interface Event {
  id: string
  title: string
  slug: string
  date: string
  endTime?: string
  location: string
  venue?: string
  address?: string
  /** How to arrive (parking, entrance, floor), from the admin's "Getting there" field. */
  arrivalNote?: string | null
  description: string
  url?: string
  communityId: string
  /** Partners co-host too. /api/events already aligns these as {id,name,logo}. */
  partners?: { id: string; name: string; logo: string }[]
  communityName?: string
  communityLogo?: string
  communityLogos?: string[]
  eventType?: 'in-person' | 'hybrid' | 'virtual'
  rsvpEnabled?: boolean
  externalRsvpUrl?: string | null
  /** The organizer's own question on the RSVP form, if any. */
  rsvpQuestion?: string | null
  rsvpQuestionRequired?: boolean
  /** Seats, when the organizer set a limit, and how many are left (sent only on this page's read). */
  capacity?: number | null
  spotsLeft?: number
  /** DEVSA's own event — the only events the code of conduct governs directly. */
  isOfficial?: boolean
}

interface EventPageClientProps {
  slug: string
}

/**
 * A host as this page draws it. Partners carry `kind: "partner"` so the card
 * shows their own description and links rather than treating a blank
 * description as a one-off host, and an optional square `mark` for the small
 * round slots, where a wide wordmark shrinks to nothing (Geekdom's full logo
 * is a wordmark; its mark is the crown).
 */
/**
 * `one-off` is a host typed into the admin rather than picked from the
 * directory. It has a name and perhaps a logo, and nothing else to say.
 */
type EventHost = TechCommunity & { kind?: "community" | "partner" | "one-off"; mark?: string }

/**
 * DEVSA as the host, for an official event with no community or partner on it
 * — a roundtable DEVSA convenes on its own. Without this the page had no
 * "Hosted by" row and no host card at all, as if nobody were running it.
 */
const DEVSA_HOST: EventHost = {
  id: "devsa",
  name: "DEVSA",
  logo: "/branding/devsa-logo.svg",
  description:
    "DEVSA is community infrastructure for San Antonio's learners and builders: one channel connecting them with the city's tech groups, from the shared calendar and public directory to DEVSA TV and four conferences a year. A 501(c)(3), run by a volunteer board.",
  website: "https://www.devsa.community/about",
} as EventHost

// DEVSA Discord - all community organizers are in this server
const DEVSA_DISCORD = "/discord"

export function EventPageClient({ slug }: EventPageClientProps) {
  const router = useRouter()
  const [event, setEvent] = useState<Event | null | undefined>(undefined)
  const [copied, setCopied] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [hasHistory, setHasHistory] = useState(false)
  // Host logos measured wider than tall once loaded; those get the wide tile.
  const [wideLogos, setWideLogos] = useState<Set<string>>(new Set())

  // Track whether the user navigated here from within the app
  useEffect(() => {
    setHasHistory(window.history.length > 1 && document.referrer.includes(window.location.origin))
  }, [])
  
  // RSVP form state
  const [rsvpForm, setRsvpForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    answer: '',
    stage: '',
    joinNewsletter: false
  })
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false)
  const [rsvpSuccess, setRsvpSuccess] = useState(false)
  const [rsvpWaitlisted, setRsvpWaitlisted] = useState(false)
  const [rsvpError, setRsvpError] = useState('')
  const [allEventCommunities, setAllEventCommunities] = useState<EventHost[]>([])

  // Update current time every minute for live "Happening Now" detection
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        // Asks for this one event rather than the whole calendar: a link-only
        // event is not in the public list, but answers to its own slug.
        const response = await fetch(`/api/events?slug=${encodeURIComponent(slug)}`)
        if (response.ok) {
          const data = await response.json()
          const foundEvent = data.events?.find((e: Event) => e.slug === slug)
          if (foundEvent) {
            setEvent(foundEvent)
            return
          }
        }
      } catch (error) {
        console.error("Error fetching event:", error)
      }
      
      setEvent(null)
    }
    
    fetchEvent()
  }, [slug])

  /**
   * Every host on the event: communities and partners, as one list.
   *
   * This read /api/communities alone, so a partner-hosted event rendered with
   * no mark and no name — the hero simply had no host row. Four published
   * events are partner-only and ten more pair a partner with a community, so
   * it was not an edge case.
   *
   * Partners come off the event itself: /api/events already resolves them into
   * an aligned {id, name, logo} array, specifically because its partnerNames
   * and partnerLogos arrays cannot be zipped — one partner without a logo
   * shifts every later name onto the wrong mark. No second request needed.
   *
   * Communities first, then partners, which is the order the calendar rows and
   * the OG card use, so a collaboration reads the same wherever you meet it.
   */
  useEffect(() => {
    if (!event) return

    const eventPartners = (event.partners || []).filter((p) => p.name)

    const communityIds = (event.communityId || '')
      .split(',')
      .map((id: string) => id.trim())
      .filter(Boolean)

    const fetchHosts = async () => {
      try {
        // Partners come back from /api/events as {id, name, logo} only, which
        // is why a partner-hosted event used to show DEVSA's own blurb in the
        // host card: an empty description read as a one-off host. The full
        // records carry the description, the website and the square mark.
        const [communityRes, partnerRes] = await Promise.all([
          communityIds.length ? fetch('/api/communities') : Promise.resolve(null),
          eventPartners.length ? fetch('/api/partners') : Promise.resolve(null),
        ])
        const communities: TechCommunity[] = communityRes?.ok
          ? (await communityRes.json()).communities || []
          : []
        const partnerRecords: { id: string; description?: string; website?: string; mark?: string; logo?: string }[] =
          partnerRes?.ok ? (await partnerRes.json()).partners || [] : []

        const partnerHosts: EventHost[] = eventPartners.map((p) => {
          const full = partnerRecords.find((r) => r.id === p.id)
          return {
            id: p.id,
            name: p.name,
            logo: full?.logo || p.logo,
            description: full?.description || '',
            website: full?.website,
            mark: full?.mark,
            kind: 'partner',
          }
        })

        const matched = communityIds
          .map((id: string) => {
            const found = communities.find((c) => c.id === id)
            if (found) return found
            // A one-off host typed into the admin rather than picked from the
            // directory: the event carries its own name and logo.
            if (event.communityName) {
              return {
                id,
                name: event.communityName,
                logo: event.communityLogo || '/devsa-gradient.svg',
                description: '',
                kind: 'one-off',
              } as EventHost
            }
            return null
          })
          .filter(Boolean) as EventHost[]

        const hosts: EventHost[] = [...matched, ...partnerHosts]
        if (!hosts.length && event.isOfficial) hosts.push(DEVSA_HOST)
        if (hosts.length) setAllEventCommunities(hosts)
      } catch (error) {
        console.error("Error fetching event hosts:", error)
      }
    }

    fetchHosts()
  }, [event])

  // The host cards: everyone in "Hosted by" except one-off hosts, which have
  // nothing of their own to show. See the section itself.
  const hostCards = allEventCommunities.filter((c) => c.kind !== "one-off")

  if (event === undefined) {
    return (
      <main className="min-h-screen bg-white">
        <div className="page-shell py-20 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#ef426f]" />
        </div>
      </main>
    )
  }

  if (event === null) {
    return (
      <main className="min-h-screen bg-white">
        <div className="page-shell py-20 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-4">Event Not Found</h1>
          <p className="text-lg text-gray-600 leading-relaxed mb-8">
            The event you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <button
            onClick={() => hasHistory ? router.back() : router.push('/events')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#ef426f] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d63760] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            {hasHistory ? 'Go Back' : 'All Events'}
          </button>
        </div>
      </main>
    )
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : ""
  const shareText = `${event.title} - ${formatFullDate(event.date)}`

  /**
   * From lib/event-display, not from a copy here.
   *
   * This page used to compute status itself, without the guard the list has
   * against an end time that lands before its start. An organizer picking a
   * past date on the end field — last month's date, one click away in a picker
   * — produced an event the calendar listed as upcoming and this page declared
   * "Event Ended", which also hid the RSVP form below. The list was right and
   * this page was wrong, and nothing surfaced the disagreement.
   */
  const eventStatus = getEventStatus(event, currentTime)
  // Part of DreamTech: its poster beside the title, and the RSVP in the hero, since that is on dreamweek.org.
  const dreamtech = dreamtechSession(event.externalRsvpUrl)

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const textArea = document.createElement("textarea")
      textArea.value = shareUrl
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand("copy")
      document.body.removeChild(textArea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const shareToX = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank"
    )
  }

  const shareToLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      "_blank"
    )
  }

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setRsvpSubmitting(true)
    setRsvpError('')

    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          eventSlug: event.slug,
          communityId: event.communityId,
          firstName: rsvpForm.firstName,
          lastName: rsvpForm.lastName,
          email: rsvpForm.email,
          answer: rsvpForm.answer,
          stage: rsvpForm.stage || undefined,
          joinNewsletter: rsvpForm.joinNewsletter,
        })
      })

      const data = await response.json()

      if (response.ok) {
        setRsvpSuccess(true)
        setRsvpWaitlisted(data.waitlisted === true)
        setRsvpForm({ firstName: '', lastName: '', email: '', answer: '', stage: '', joinNewsletter: false })
      } else {
        setRsvpError(data.error || 'Failed to submit RSVP')
      }
    } catch {
      setRsvpError('Failed to submit RSVP. Please try again.')
    } finally {
      setRsvpSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-white">
      {/* The hero.
...
          This page used to open the way nothing else on the site opens: a
          white ground, a back link and a rounded-2xl card wrapping the whole
          page. Home, /events, /buildingtogether and /about all open full-bleed
          on #0a0a0a, so an event — the thing every share link and every
          calendar row points at — was the one destination that looked like a
          different product.

          It now opens on the same ground, and deliberately echoes the share
          card for this event: host marks, title, when and where, in that
          order. Somebody who clicks a posted link should land on the thing
          they clicked.

          The title is the documented marketing ramp. It was
          `text-2xl sm:text-3xl lg:text-4xl font-extrabold`, which rendered an
          event name two steps below the h2 of any marketing section on the
          site — the one piece of copy the page exists for, set smaller than
          its neighbours' subheadings.

          Labels are the mono idiom, which is the one this route is supposed to
          use: /events and the conference pages are where mono *is* the brand
          grammar. The page had invented a third form — sans at mono's size
          with tracking-widest — which is exactly the drift the design-system
          skill was written to stop. */}
      <section className={`relative ${dreamtech ? "bg-[#14141e]" : "bg-[#0a0a0a]"}`} data-bg-type="dark">
        {/* pt clears the fixed navbar. The hero is the first thing under it
              and the back link was sitting almost against the bar. */}
          <div className="page-shell pb-10 pt-24 md:pb-14 md:pt-28">
          <button
            onClick={() => (hasHistory ? router.back() : router.push("/events"))}
            className="mb-8 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-white/55 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            {hasHistory ? "Back" : "All events"}
          </button>

          <div className={dreamtech ? "grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16" : undefined}>
          <div className="min-w-0">
          {/* Every host, marks and names, joined with "+" — the same model the
              calendar rows and the OG card use. This page said " × ", which
              made one relationship read two ways depending on where you met
              it. */}
          {allEventCommunities.length > 0 && (
            <div className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-3">
              {/* Overlapped, but only just, and only when there is more than
                  one. The marks were square tiles at -space-x-2.5, so each one
                  covered a corner of the mark behind it — on square logos that
                  reads as clipping rather than as a stack. Circles overlap
                  cleanly because the shape that gets covered is the same shape
                  doing the covering, and a lone host sits on its own with no
                  negative margin at all.

                  The ring is the hero's own ground, so the gap between marks
                  reads as space rather than as a border. */}
              <span
                aria-hidden
                className={`flex shrink-0 ${allEventCommunities.length > 1 ? "-space-x-3" : ""}`}
              >
                {allEventCommunities.map((c) => {
                  const src = c.mark || c.logo || "/devsa-gradient.svg"
                  // A host with no logo (one typed into the admin) gets the
                  // gradient. Padded and contained like a logo, it drew a
                  // square of gradient inside the circle; it fills it instead.
                  const placeholder = src === "/devsa-gradient.svg"
                  return (
                    <span
                      key={c.id}
                      className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full bg-white/[0.07] ring-2 ring-[#0a0a0a]"
                    >
                      <Image
                        src={src}
                        alt=""
                        fill
                        className={placeholder ? "object-cover" : "object-contain p-2"}
                        sizes="48px"
                      />
                    </span>
                  )
                })}
              </span>
              <p className="min-w-0 font-mono text-[11px] uppercase tracking-widest text-white/55">
                Hosted by{" "}
                <span className="text-white/85">
                  {allEventCommunities.map((c) => c.name).join(" + ")}
                </span>
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
            <h1 className="max-w-4xl text-balance font-sans text-4xl font-black leading-[0.98] tracking-[-0.02em] text-white md:text-5xl lg:text-6xl">
              {event.title}
            </h1>
            {eventStatus === "happening" && (
              <span className="mt-2 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-500 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-white">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                Happening now
              </span>
            )}
            {eventStatus === "ended" && (
              <span className="mt-2 inline-flex shrink-0 items-center rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-white/60">
                Event ended
              </span>
            )}
            {event.eventType && event.eventType !== "in-person" && (
              <span className="mt-2 inline-flex shrink-0 items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-white/60">
                {event.eventType}
              </span>
            )}
          </div>

          {/* When and where, as two columns of plain type rather than two
              bordered grey tiles with icon chips. The tiles were the page's
              loudest element and they carried its least surprising
              information. */}
          <div className="mt-9 grid gap-7 sm:grid-cols-2 sm:gap-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-white/45">
                Date &amp; time
              </p>
              <p className="mt-2.5 text-xl font-semibold leading-snug text-white">
                {formatFullDate(event.date)}
              </p>
              {/* The zone is derived per event. This line ended in a literal
                  " CST" on every event; San Antonio observes daylight time
                  from March to November, so most of the calendar printed the
                  wrong zone beside a correct time. */}
              <p className="mt-1 text-[15px] text-white/65">
                {formatTime(event.date)}
                {event.endTime && (
                  <>
                    {" – "}
                    {formatTime(event.endTime)}
                  </>
                )}{" "}
                {formatZoneLabel(event.date)}
              </p>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-white/45">
                Location
              </p>
              {event.venue ? (
                <>
                  <p className="mt-2.5 text-xl font-semibold leading-snug text-white">
                    {event.venue}
                  </p>
                  {event.address && (
                    <p className="mt-1 text-[15px] text-white/65">{event.address}</p>
                  )}
                </>
              ) : (
                <p className="mt-2.5 text-xl font-semibold leading-snug text-white">
                  {event.location}
                </p>
              )}
            </div>
          </div>

          {/* The organizer's "Getting there" note (parking, entrance, floor), on a
              row of its own under both columns. Inside the location column it
              made that column three times the height of the date column, and the
              pair stopped reading as a pair. Starts at the page's left gutter,
              like everything else in the hero; the teal edge matches the note's
              box in the emails. */}
          {event.arrivalNote && (
            <p className="mt-8 max-w-3xl border-l-2 border-[#00b2a9] pl-4 text-[15px] leading-relaxed text-white/70">
              {arrivalNoteRuns(event.arrivalNote).map((run, i) =>
                run.bold ? <strong key={i} className="font-semibold text-white">{run.text}</strong> : <span key={i}>{run.text}</span>,
              )}
            </p>
          )}
          {dreamtech && (
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              {eventStatus !== "ended" && (
                <a
                  href={httpUrl(event.externalRsvpUrl) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("dreamtech_rsvp", { session: dreamtech.slug, from: "event" })}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#fbb731] px-6 py-3 text-base font-bold text-[#14141e] transition-colors hover:bg-[#ffc95e]"
                >
                  RSVP on dreamweek.org
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
              <Link href={`${DREAMTECH_PATH}#${dreamtech.day.key}`} className="text-base font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                See the DreamTech schedule
              </Link>
            </div>
          )}
          </div>
          {dreamtech && (
            // eslint-disable-next-line @next/next/no-img-element -- drawn by our own route at its size
            <img
              src={`/api/og/event/${event.slug}/social`}
              alt={`${dreamtech.hook.join(" ")} ${dreamtech.sub}`}
              width={1080}
              height={1350}
              className="mx-auto aspect-4/5 w-full max-w-sm rounded-xl ring-1 ring-white/15"
            />
          )}
          </div>
        </div>
      </section>

      <section data-bg-type="light">
        <div className="page-shell py-12 sm:py-16">
          {/* Left-aligned, not centered. The hero above runs the full page-shell
              and starts at its left gutter; a centered column underneath it
              started further right, so the page had two left edges and the
              most visible vertical line on it was a misalignment.

              This is what /about does — max-w-3xl with no mx-auto in both the
              hero and the prose, so one gutter carries the whole page. */}
          <div className="max-w-3xl">
            <div className="space-y-10">
            <div>
              {/* The section head, in the mono idiom the hero now uses.
                  It was an 18px bold sans h3 — the same weight and nearly the
                  same size as the body it introduced, so after a 60px hero it
                  read as the page giving up rather than as a new section. A
                  small mono label with a rule does the separating, and leaves
                  the description itself as the largest thing below the fold. */}
              <h2 className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-gray-400">
                About this event
                <span aria-hidden className="h-px flex-1 bg-gray-200" />
              </h2>
              <div className="prose prose-gray max-w-none prose-p:text-[17px] prose-p:leading-[1.75] prose-li:text-[17px]">
                <EventDescription text={event.description} />
              </div>
            </div>

            {/* RSVP — built-in form */}
            {event.rsvpEnabled && eventStatus === "upcoming" && (
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                <h3 className="text-lg font-bold tracking-tight text-gray-900 mb-4">RSVP for this event</h3>
                {rsvpSuccess ? (
                  <div className="text-center py-6">
                    <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                      <Check className="h-6 w-6 text-green-600" />
                    </div>
                    {rsvpWaitlisted ? (
                      <>
                        <p className="text-lg font-semibold text-gray-900 mb-2">You&apos;re on the waitlist</p>
                        <p className="text-sm text-gray-600">The event is full. If a spot opens, the organizers will move you up and email you.</p>
                      </>
                    ) : (
                      <>
                        <p className="text-lg font-semibold text-gray-900 mb-2">You&apos;re all set!</p>
                        <p className="text-sm text-gray-600">Thanks for RSVPing. We&apos;ll see you there!</p>
                      </>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4">
                    {/* A capped event says where it stands before anyone fills the form in. */}
                    {event.capacity ? (
                      event.spotsLeft === 0 ? (
                        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                          This event is full. Join the waitlist and you&apos;ll get an email if a spot opens.
                        </p>
                      ) : typeof event.spotsLeft === "number" && event.spotsLeft <= 10 ? (
                        <p className="text-sm font-medium text-gray-700">
                          {event.spotsLeft} {event.spotsLeft === 1 ? "spot" : "spots"} left
                        </p>
                      ) : null
                    ) : null}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                          First Name
                        </label>
                        <input
                          type="text"
                          id="firstName"
                          required
                          value={rsvpForm.firstName}
                          onChange={(e) => setRsvpForm(prev => ({ ...prev, firstName: e.target.value }))}
                          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ef426f] focus:border-transparent"
                          placeholder="Your first name"
                        />
                      </div>
                      <div>
                        <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                          Last Name
                        </label>
                        <input
                          type="text"
                          id="lastName"
                          required
                          value={rsvpForm.lastName}
                          onChange={(e) => setRsvpForm(prev => ({ ...prev, lastName: e.target.value }))}
                          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ef426f] focus:border-transparent"
                          placeholder="Your last name"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="rsvpEmail" className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        id="rsvpEmail"
                        required
                        value={rsvpForm.email}
                        onChange={(e) => setRsvpForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ef426f] focus:border-transparent"
                        placeholder="your@email.com"
                      />
                    </div>
                    {/* The organizer's own question, set in the admin. */}
                    {event.rsvpQuestion && (
                      <div>
                        <label htmlFor="rsvpAnswer" className="block text-sm font-medium text-gray-700 mb-1">
                          {event.rsvpQuestion}
                          {!event.rsvpQuestionRequired && (
                            <span className="ml-1.5 font-normal text-gray-500">(optional)</span>
                          )}
                        </label>
                        <input
                          type="text"
                          id="rsvpAnswer"
                          required={event.rsvpQuestionRequired === true}
                          maxLength={500}
                          value={rsvpForm.answer}
                          onChange={(e) => setRsvpForm(prev => ({ ...prev, answer: e.target.value }))}
                          className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ef426f] focus:border-transparent"
                        />
                      </div>
                    )}
                    {/* Optional, and only counted in totals: how DEVSA knows how many students it reaches (lib/rsvp-stage.ts). */}
                    <fieldset>
                      <legend className="block text-sm font-medium text-gray-700 mb-1.5">
                        Are you a student, working in tech, or exploring?
                        <span className="ml-1.5 font-normal text-gray-500">(optional)</span>
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {RSVP_STAGES.map((s) => {
                          const on = rsvpForm.stage === s.value
                          return (
                            <button
                              key={s.value}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setRsvpForm(prev => ({ ...prev, stage: on ? '' : s.value }))}
                              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                                on ? 'border-[#ef426f] bg-[#ef426f] text-white' : 'border-gray-300 text-gray-700 hover:border-gray-400'
                              }`}
                            >
                              {s.label}
                            </button>
                          )
                        })}
                      </div>
                      <p className="mt-1.5 text-xs text-gray-500">Only ever counted in totals, never shared with your name.</p>
                    </fieldset>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="joinNewsletter"
                        checked={rsvpForm.joinNewsletter}
                        onChange={(e) => setRsvpForm(prev => ({ ...prev, joinNewsletter: e.target.checked }))}
                        className="mt-1 h-4 w-4 rounded border-gray-300 text-[#ef426f] focus:ring-[#ef426f]"
                      />
                      <label htmlFor="joinNewsletter" className="text-sm text-gray-600">
                        Join the DEVSA mailing list for updates on local tech events and community news
                      </label>
                    </div>
                    {rsvpError && (
                      <p className="text-sm text-red-600">{rsvpError}</p>
                    )}
                    {/* DEVSA's own events only: a group's event on the calendar
                        runs under that group's rules, not DEVSA's. */}
                    {event.isOfficial && (
                      <p className="text-sm text-gray-500">
                        This is a DEVSA event, and our{" "}
                        <a href="/code-of-conduct" className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
                          code of conduct
                        </a>{" "}
                        applies.
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#ef426f] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#d63760] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {rsvpSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : event.capacity && event.spotsLeft === 0 ? (
                        'Join the waitlist'
                      ) : (
                        'Submit RSVP'
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* RSVP — external registration button */}
            {/* httpUrl again here, not only on save: a link stored before the API checked
                it never reaches an href unless it is http(s). */}
            {!dreamtech && !event.rsvpEnabled && httpUrl(event.externalRsvpUrl) && eventStatus === "upcoming" && (
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                <h3 className="text-lg font-bold tracking-tight text-gray-900 mb-2">Register for this event</h3>
                <p className="text-sm text-gray-600 mb-4">
                  {(() => {
                    const name = event.communityName || 'The community group'
                    const parts = name.split(', ').filter(Boolean)
                    if (parts.length > 1) {
                      const formatted = parts.length === 2
                        ? `${parts[0]} and ${parts[1]}`
                        : `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`
                      return `${formatted} are`
                    }
                    return `${name} is`
                  })()} managing registration for this event on an external platform.
                </p>
                <a
                  href={httpUrl(event.externalRsvpUrl) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#ef426f] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#d63760] hover:shadow-lg"
                >
                  RSVP
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-8 border-t border-gray-100">
              <div className="flex flex-wrap items-center gap-3">
                {event.url && (
                  <a
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#ef426f] hover:shadow-lg"
                  >
                    Register / RSVP
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                
                {/* Save to Calendar - inline buttons */}
                <a
                  href={buildCalendarLinks(event).googleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-50 hover:border-gray-300"
                  title="Add to Google Calendar"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </a>
                <button
                  onClick={() => downloadIcs(event)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-50 hover:border-gray-300"
                  title="Download .ics file (Apple/Outlook)"
                >
                  <Calendar className="h-4 w-4" />
                  .ics
                </button>
              </div>
              
              {/* Share buttons */}
              <div className="flex items-center gap-2 sm:ml-auto">
                <span className="text-sm font-medium text-gray-500 mr-1">Share:</span>
                {/* Save or share the 1080x1350 graphic. Prefetched here, since
                    this page is about one event; see ShareImageMenu. */}
                <ShareImageMenu
                  slug={event.slug}
                  title={event.title}
                  text={shareText}
                  url={shareUrl}
                  size="md"
                  label="Image"
                  prefetch
                />
                <button
                  onClick={shareToX}
                  className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-gray-200 bg-white text-gray-600 transition-all hover:bg-gray-900 hover:text-white hover:border-gray-900"
                  title="Share on X"
                >
                  <XIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={shareToLinkedIn}
                  className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-gray-200 bg-white text-gray-600 transition-all hover:bg-[#0077b5] hover:text-white hover:border-[#0077b5]"
                  title="Share on LinkedIn"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={handleCopyLink}
                  className={`inline-flex items-center justify-center h-10 w-10 rounded-xl border transition-all ${
                    copied
                      ? "bg-green-500 text-white border-green-500"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                  }`}
                  title={copied ? "Copied!" : "Copy link"}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* One card per host, communities and partners alike.

              Headed by a mono label like the rest of the page, so the stack of
              cards reads as a section rather than as three more boxes after the
              description ends. */}
          {/* One-off hosts get no card. Theirs used to carry DEVSA's own
              pitch ("Find your people. Build your future." and what DEVSA
              does) under "The host", which read as DEVSA running an event it
              only listed. They are still named in the "Hosted by" row above. */}
          {hostCards.length > 0 && (
            <div className="mt-14 space-y-6">
              <h2 className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-gray-400">
                {hostCards.length > 1 ? "The hosts" : "The host"}
                <span aria-hidden className="h-px flex-1 bg-gray-200" />
              </h2>
              {hostCards.map((comm) => {
                const isPartner = comm.kind === 'partner'
                // Every host gets the same square tile unless its logo is
                // actually a wordmark. This used to assume any partner without
                // a square `mark` was wide, so PyTexas's square Texas logo sat
                // in a 128px tile beside Alamo Python's 48px one. The logo's
                // own shape decides now, measured when it loads.
                const wideLogo = !comm.mark && wideLogos.has(comm.id)
                return (
            <div key={comm.id} className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-4 mb-5">
                <div className={`relative h-12 shrink-0 rounded-lg shadow-sm overflow-hidden bg-gray-900 p-2 ${wideLogo ? 'w-32' : 'w-12'}`}>
                  <Image
                    src={comm.mark || comm.logo || '/devsa-gradient.svg'}
                    alt={comm.name}
                    fill
                    className="object-contain p-1"
                    sizes="128px"
                    onLoad={(e) => {
                      const img = e.currentTarget
                      if (img.naturalWidth > img.naturalHeight * 1.4 && !wideLogos.has(comm.id))
                        setWideLogos((s) => new Set(s).add(comm.id))
                    }}
                  />
                </div>
                <h3 className="text-xl font-bold tracking-[-0.01em] text-gray-900 sm:text-2xl">About {comm.name}</h3>
              </div>
              {comm.description ? (
                <p className="text-[15px] text-gray-600 leading-relaxed mb-6">{comm.description}</p>
              ) : null}
            
              {/* Community Links */}
              <div className="flex flex-wrap gap-2">
                {comm.website && (
                  <a
                    href={comm.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100"
                  >
                    <Globe className="h-4 w-4" />
                    Website
                  </a>
                )}
                {comm.meetup && (
                  <a
                    href={comm.meetup}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6.98.555a.518.518 0 00-.105.011.53.53 0 10.222 1.04.533.533 0 00.409-.633.531.531 0 00-.526-.418zm6.455.638a.984.984 0 00-.514.143.99.99 0 101.02 1.699.99.99 0 00.34-1.36.992.992 0 00-.846-.482zm-3.03 2.236a5.029 5.029 0 00-4.668 3.248 3.33 3.33 0 00-1.46.551 3.374 3.374 0 00-.94 4.562 3.634 3.634 0 00-.605 4.649 3.603 3.603 0 002.465 1.597c.018.732.238 1.466.686 2.114a3.9 3.9 0 005.423.992c.068-.047.12-.106.184-.157.987.881 2.47 1.026 3.607.24a2.91 2.91 0 001.162-1.69 4.238 4.238 0 002.584-.739 4.274 4.274 0 001.19-5.789 2.466 2.466 0 00.433-3.308 2.448 2.448 0 00-1.316-.934 4.436 4.436 0 00-.776-2.873 4.467 4.467 0 00-5.195-1.656 5.106 5.106 0 00-2.773-.807zm-5.603.817a.759.759 0 00-.423.135.758.758 0 10.863 1.248.757.757 0 00.193-1.055.758.758 0 00-.633-.328zm15.994 2.37a.842.842 0 00-.47.151.845.845 0 101.175.215.845.845 0 00-.705-.365zm-8.15 1.028c.063 0 .124.005.182.014a.901.901 0 01.45.187c.169.134.273.241.432.393.24.227.414.089.534.02.208-.122.369-.219.984-.208.633.011 1.363.237 1.514 1.317.168 1.199-1.966 4.289-1.817 5.722.106 1.01 1.815.299 1.96 1.22.186 1.198-2.136.753-2.667.493-.832-.408-1.337-1.34-1.12-2.26.16-.688 1.7-3.498 1.757-3.93.059-.44-.177-.476-.324-.484-.19-.01-.34.081-.526.362-.169.255-2.082 4.085-2.248 4.398-.296.56-.67.694-1.044.674-.548-.029-.798-.32-.72-.848.047-.31 1.26-3.049 1.323-3.476.039-.265-.013-.546-.275-.68-.263-.135-.572.07-.664.227-.128.215-1.848 4.706-2.032 5.038-.316.576-.65.76-1.152.784-1.186.056-2.065-.92-1.678-2.116.173-.532 1.316-4.571 1.895-5.599.389-.69 1.468-1.216 2.217-.892.387.167.925.437 1.084.507.366.163.759-.277.913-.412.155-.134.302-.276.49-.357.142-.06.343-.095.532-.094zm10.88 2.057a.468.468 0 00-.093.011.467.467 0 00-.36.555.47.47 0 00.557.36.47.47 0 00.36-.557.47.47 0 00-.464-.37zm-22.518.81a.997.997 0 00-.832.434 1 1 0 101.39-.258 1 1 0 00-.558-.176zm21.294 2.094a.635.635 0 00-.127.013.627.627 0 00-.48.746.628.628 0 00.746.483.628.628 0 00.482-.746.63.63 0 00-.621-.496zm-18.24 6.097a.453.453 0 00-.092.012.464.464 0 10.195.908.464.464 0 00.356-.553.465.465 0 00-.459-.367zm13.675 1.55a1.044 1.044 0 00-.583.187 1.047 1.047 0 101.456.265 1.044 1.044 0 00-.873-.451zM11.4 22.154a.643.643 0 00-.36.115.646.646 0 00-.164.899.646.646 0 00.899.164.646.646 0 00.164-.898.646.646 0 00-.54-.28z" />
                    </svg>
                    Meetup
                  </a>
                )}
                {comm.luma && (
                  <a
                    href={comm.luma}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100"
                  >
                    <Calendar className="h-4 w-4" />
                    Lu.ma
                  </a>
                )}
                {comm.linkedin && (
                  <a
                    href={comm.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-[#0077b5] hover:text-white hover:border-[#0077b5]"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                    LinkedIn
                  </a>
                )}
                {comm.twitter && (
                  <a
                    href={comm.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-900 hover:text-white hover:border-gray-900"
                  >
                    <XIcon className="h-4 w-4" />
                    X / Twitter
                  </a>
                )}
                {comm.instagram && (
                  <a
                    href={comm.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-linear-to-r hover:from-[#f09433] hover:via-[#e6683c] hover:to-[#dc2743] hover:text-white hover:border-transparent"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>
                    </svg>
                    Instagram
                  </a>
                )}
                {comm.youtube && (
                  <a
                    href={comm.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-[#FF0000] hover:text-white hover:border-[#FF0000]"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                    YouTube
                  </a>
                )}
                {comm.twitch && (
                  <a
                    href={comm.twitch}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-[#9146FF] hover:text-white hover:border-[#9146FF]"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/>
                    </svg>
                    Twitch
                  </a>
                )}
                {comm.facebook && (
                  <a
                    href={comm.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                    Facebook
                  </a>
                )}
                {comm.github && (
                  <a
                    href={comm.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-900 hover:text-white hover:border-gray-900"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                    </svg>
                    GitHub
                  </a>
                )}
                {/* Communities always get a Discord button, falling back to
                    DEVSA's server where every organizer is. A partner only
                    gets one if it has its own: DEVSA's Discord is not
                    Geekdom's. */}
                {(!isPartner || comm.discord) && (
                <a
                  href={comm.discord || DEVSA_DISCORD}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-[#5865F2] hover:text-white hover:border-[#5865F2]"
                >
                  <DiscordIcon className="h-4 w-4" />
                  Discord
                </a>
                )}
              </div>
            </div>
                )
              })}
            </div>
          )}
          </div>
        </div>
      </section>
    </main>
  )
}
