"use client"

import { GoogleCalendarIcon, AppleCalendarIcon, OutlookIcon } from "@/components/icons/calendar-icons"
import { DiscordIcon } from "@/components/icons/social-icons"
import { CommunityNetwork } from "@/components/community-network"
import { useState, useMemo, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Search, ChevronLeft, ChevronRight, ChevronDown, CalendarIcon, Plus, CalendarPlus, Rss, Check, Copy, X, MapPin, ArrowUpRight, Mail } from "lucide-react"
import type { TechCommunity } from "@/data/communities"
import Image from "next/image"
import Link from "next/link"
import { logoOnLight, logoOnDark } from "@/lib/logo-invert"
import { getEventBrand } from "@/lib/event-brands"
import { DreamtechCard, DreamtechDayCard } from "@/components/events/dreamtech-card"
import { dreamtechSession } from "@/data/dreamtech/schedule-2027"
import { EventBrandLockup } from "@/components/events/event-brand-lockup"
import { ShareImageMenu } from "@/components/events/share-image-menu"
import { StartupWeekBand, isFirstStartupWeekDay } from "@/components/events/startup-week-band"
import { eventDescriptionToPlainText } from "@/lib/event-markdown"
import { track } from "@vercel/analytics"
import { calendarSubscribeLinks, newSubscribeCode } from "@/lib/calendar-subscribe"
import {
  buildCalendarLinks,
  dayKeyFromParts,
  downloadIcs,
  effectiveEndMs,
  formatDayHeading,
  formatWeekday,
  formatDayShort,
  formatTime,
  getEventStatus,
  localDayKey,
  relativeDayLabel,
} from "@/lib/event-display"

interface FirestoreEvent {
  id: string
  title: string
  slug: string
  date: string
  endTime?: string
  location: string
  venue?: string
  address?: string
  description: string
  url?: string
  communityId: string
  communityName?: string
  communityLogo?: string
  communityLogos?: string[]
  partnerNames?: string
  partnerLogos?: string[]
  partners?: { id: string; name: string; logo: string }[]
  isOfficial?: boolean
  brand?: string
  detailsUrl?: string
  externalRsvpUrl?: string | null
  eventType?: 'in-person' | 'hybrid' | 'virtual'
}

interface EventCalendarProps {
  /**
   * Only events that have not ended.
   *
   * This used to receive every event, so days in the past were marked as
   * having events and stayed clickable — but the list below excludes ended
   * events, so clicking one filtered to nothing and reported "No events match
   * your filters". The picker was offering days it could not deliver.
   */
  events: Array<{ date: string }>
  /**
   * Events that have ended. Their days get grey dots and stay clickable,
   * because the list now shows a past day's events when one is picked — the
   * reason past days were dropped from the grid (a click that filtered to
   * nothing) no longer holds.
   */
  pastEvents: Array<{ date: string }>
  /** A `localDayKey`, not a Date — see the note on `eventCounts`. */
  selectedDay: string | null
  onSelectDay: (day: string | null) => void
}

function EventCalendar({
  events,
  pastEvents,
  selectedDay,
  onSelectDay,
}: EventCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay()

  /**
   * Which days have events, keyed the way the list groups them, and how many.
   *
   * `toDateString()` before, which resolves in the reader's own timezone while
   * the list groups in San Antonio's. For anyone outside Central those two
   * disagreed: a 7pm Thursday event is Friday in London, so the dot sat on
   * Friday and clicking it filtered against a list that had filed the event
   * under Thursday. Same bug as the detail page's, one surface further out.
   *
   * A count rather than a set since the grid took the spotlight videos' look:
   * each event is a dot, so a busy day reads as busy before it is clicked.
   */
  const [eventCounts, pastCounts] = useMemo(() => {
    const tally = (list: Array<{ date: string }>) => {
      const counts = new Map<string, number>()
      list.forEach((event) => {
        const key = localDayKey(event.date)
        counts.set(key, (counts.get(key) ?? 0) + 1)
      })
      return counts
    }
    const upcoming = tally(events)
    const past = tally(pastEvents)
    return [upcoming, past]
  }, [events, pastEvents])

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const handleDateClick = (day: number) => {
    const key = dayKeyFromParts(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    )
    if (selectedDay === key) onSelectDay(null)
    else if (eventCounts.has(key) || pastCounts.has(key)) onSelectDay(key)
  }

  return (
    // The month as the spotlight videos draw it: a dark card on the white page,
    // a tile per day, a brand-coloured dot per event. The dots cycle teal, pink
    // and orange as the videos do; the colour is not a category.
    //
    // Measured on the tile (#171717): day numbers at white/55 are 6.1:1, event
    // days at white/90. The selected day is a pink tint with a pink ring, not
    // solid pink — white on #ef426f is 3.7:1, under the 4.5:1 floor for text
    // this small; on the tint it is 13.3:1.
    //
    // Sticky lives on the rail wrapper below, not here — this used to declare
    // it too, which did nothing (the outer element already sticks) and hid
    // where the offset actually comes from.
    <div className="rounded-2xl border border-neutral-800 bg-[#0a0a0a] p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-black leading-none tracking-[-0.03em] text-white">
            {currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </h3>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-[#00b2a9]">
            devsa.community/events
          </p>
        </div>
        <div className="flex gap-0.5">
          <button
            onClick={goToPreviousMonth}
            className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-neutral-800 hover:text-white"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={goToNextMonth}
            className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-neutral-800 hover:text-white"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center font-mono text-[10px] uppercase tracking-wider text-white/55">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDayOfMonth }).map((_, index) => (
          <div key={`empty-${index}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const day = index + 1
          const key = dayKeyFromParts(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            day
          )
          const upcoming = eventCounts.get(key) ?? 0
          const past = pastCounts.get(key) ?? 0
          const count = upcoming + past
          const hasEvent = count > 0
          const isSelected = selectedDay === key
          // Bright dots for what is still ahead, grey for what has ended, three at most.
          const dots = [
            ...Array.from({ length: upcoming }, (_, i) => ["bg-[#00b2a9]", "bg-[#ef426f]", "bg-[#ff8200]"][(day + i) % 3]),
            ...Array.from({ length: past }, () => "bg-white/35"),
          ].slice(0, 3)

          return (
            <button
              key={day}
              onClick={() => handleDateClick(day)}
              disabled={!hasEvent}
              aria-label={hasEvent ? `${day}, ${count} ${count === 1 ? "event" : "events"}${upcoming === 0 ? ", past" : ""}` : undefined}
              aria-pressed={hasEvent ? isSelected : undefined}
              className={`relative aspect-square rounded-lg p-1 text-left font-mono text-[11px] leading-none transition-colors ${
                isSelected
                  ? "bg-[#ef426f]/25 text-white ring-2 ring-[#ef426f] ring-inset"
                  : hasEvent
                    ? "bg-neutral-900 text-white/90 hover:bg-neutral-800"
                    : "cursor-default bg-neutral-900/60 text-white/55"
              }`}
            >
              {day}
              {hasEvent && (
                <span className="absolute bottom-1 left-1 flex gap-0.5" aria-hidden>
                  {dots.map((color, i) => (
                    <span key={i} className={`h-1.5 w-1.5 rounded-full ${color}`} />
                  ))}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-4 border-t border-neutral-800 pt-3 font-mono text-[10px] uppercase tracking-wider text-white/55">
        <span className="flex items-center gap-1.5">
          <span className="flex gap-0.5" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-[#00b2a9]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#ef426f]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff8200]" />
          </span>
          Event
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-white/35" aria-hidden />
          Past
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#ef426f]/25 ring-1 ring-[#ef426f]" aria-hidden />
          Selected
        </span>
      </div>
    </div>
  )
}

// Merged event type for combining Firestore and static events
interface MergedEvent {
  id: string
  title: string
  date: string
  endTime?: string
  location: string
  venue?: string
  address?: string
  description: string
  url?: string
  communityId: string
  communityName?: string
  communityLogo?: string
  communityLogos?: string[]
  partnerNames?: string
  partnerLogos?: string[]
  partners?: { id: string; name: string; logo: string }[]
  isOfficial?: boolean
  brand?: string
  detailsUrl?: string
  externalRsvpUrl?: string | null
  slug?: string
  eventType?: 'in-person' | 'hybrid' | 'virtual'
  source: "firestore" | "static"
}

// Every date, status and calendar-link helper this list used to define
// itself now lives in lib/event-display.ts, shared with the detail page at
// /events/[slug]. Two copies of these semantics is what let the two
// surfaces disagree about whether an event had ended.

const FEED_URL = `${typeof window !== 'undefined' ? window.location.origin : 'https://www.devsa.community'}/api/events/feed`
const SITE_ORIGIN = () => (typeof window !== 'undefined' ? window.location.origin : 'https://www.devsa.community')
const FEED_SCHEMA_URL = `${typeof window !== 'undefined' ? window.location.origin : 'https://www.devsa.community'}/api/events/feed/schema`

function RssFeedModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const [copiedEmbed, setCopiedEmbed] = useState(false)

  const embedCode = `<iframe src="https://www.devsa.community/events/embed" width="100%" height="600" style="border:none;border-radius:12px" title="DEVSA Community Events"></iframe>`

  const copyFeedUrl = useCallback(() => {
    navigator.clipboard.writeText(FEED_URL).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [])

  const copyEmbedCode = useCallback(() => {
    navigator.clipboard.writeText(embedCode).then(() => {
      setCopiedEmbed(true)
      setTimeout(() => setCopiedEmbed(false), 2000)
    })
  }, [])

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-3xl max-h-[calc(100vh-4rem)] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-xl border border-gray-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                  <Rss className="h-4 w-4 text-gray-500" />
                </div>
                <p className="text-[13px] font-medium text-gray-500 uppercase tracking-widest leading-[1.3]">
                  RSS Feed
                </p>
              </div>
              <button
                onClick={onClose}
                className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 leading-[1.3]">
              Bring DEVSA events to your community
            </h3>
            <p className="mt-2 text-sm font-light text-gray-500 leading-[1.6]">
              RSS is a standard format that lets platforms automatically pull in new content. Copy the feed URL below and connect it to your Discord, Slack, website, or any tool that supports RSS — events show up automatically, no manual posting needed.
            </p>
            {/* Feed URL */}
            <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <code className="text-[13px] font-normal text-gray-500 truncate flex-1">/api/events/feed</code>
                <button
                  onClick={copyFeedUrl}
                  className="inline-flex items-center justify-center shrink-0 h-7 w-7 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  title="Copy feed URL"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-green-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <a
                href="/api/events/feed"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-gray-800 whitespace-nowrap"
              >
                <Rss className="h-3.5 w-3.5" />
                View Feed
              </a>
            </div>

            {/* How to use it (RSS) */}
            <div className="mt-6 border-t border-gray-100 pt-5">
              <p className="text-[13px] font-medium text-gray-900 leading-[1.3] mb-3">
                RSS Feed — connect to Discord, Slack &amp; more
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-3.5">
                  <p className="text-[13px] font-medium text-gray-900 leading-[1.3]">Discord</p>
                  <p className="mt-1 text-[12px] font-normal text-gray-500 leading-[1.6]">
                    Add the MonitoRSS bot to your server, create a feed with the URL above, and pick a channel. Events post automatically.
                  </p>
                </div>
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-3.5">
                  <p className="text-[13px] font-medium text-gray-900 leading-[1.3]">Slack</p>
                  <p className="mt-1 text-[12px] font-normal text-gray-500 leading-[1.6]">
                    Install the RSS app from the Slack App Directory, subscribe a channel to the feed URL, and set your check interval.
                  </p>
                </div>
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-3.5">
                  <p className="text-[13px] font-medium text-gray-900 leading-[1.3]">Website</p>
                  <p className="mt-1 text-[12px] font-normal text-gray-500 leading-[1.6]">
                    Embed our live calendar on your site with the iframe snippet below — no plugins needed. Works with any platform. <strong className="font-medium">Use the RSS feed for custom integrations.</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Embed Calendar */}
            <div className="mt-6 border-t border-gray-100 pt-5">
              <p className="text-[13px] font-medium text-gray-900 leading-[1.3] mb-2">
                Embed the calendar
              </p>
              <p className="text-[12px] font-normal text-gray-500 leading-[1.6] mb-3">
                Drop this snippet into your website to show a live calendar of community tech events happening in San Antonio. 
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                  <code className="text-[12px] font-normal text-gray-500 truncate flex-1">{`<iframe src=".../events/embed" ...>`}</code>
                  <button
                    onClick={copyEmbedCode}
                    className="inline-flex items-center justify-center shrink-0 h-7 w-7 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Copy embed code"
                  >
                    {copiedEmbed ? (
                      <Check className="h-3.5 w-3.5 text-green-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
                <a
                  href="/events/embed"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-[13px] font-medium text-gray-700 transition-colors hover:bg-gray-50 whitespace-nowrap"
                >
                  Preview
                </a>
              </div>
            </div>

            {/* Developer reference */}
            <div className="mt-6 border-t border-gray-100 pt-4">
              <p className="text-[11px] font-normal text-gray-400 leading-[1.6]">
                Building a custom integration?{' '}
                <a href={FEED_SCHEMA_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-gray-500 underline underline-offset-2 hover:text-gray-700">View feed field reference</a>
              </p>
            </div>

            {/* Footer */}
            <p className="mt-4 text-[11px] font-normal text-gray-400 leading-[1.6]">
              Powered by the DEVSA Community.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function CalendarSubscribeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [copiedIcal, setCopiedIcal] = useState(false)
  // One code per dialog, so each subscription made from it can be counted
  // (lib/calendar-subscribe.ts). The links render only while the dialog is
  // open, which is always in the browser, so server and client never compare.
  const [code] = useState(newSubscribeCode)
  const links = useMemo(() => calendarSubscribeLinks(SITE_ORIGIN(), code), [code])

  const copyIcalUrl = useCallback(() => {
    track('calendar_subscribe', { app: 'copy', from: 'events' })
    navigator.clipboard.writeText(links.feed).then(() => {
      setCopiedIcal(true)
      setTimeout(() => setCopiedIcal(false), 2000)
    })
  }, [links.feed])

  // Direct subscribe URLs for each provider
  const webcalUrl = links.webcal
  const googleSubscribeUrl = links.google
  const outlookSubscribeUrl = links.outlook

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl max-h-[calc(100vh-4rem)] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-xl border border-gray-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                  <CalendarPlus className="h-4 w-4 text-gray-500" />
                </div>
                <p className="text-[13px] font-medium text-gray-500 uppercase tracking-widest leading-[1.3]">
                  Calendar Subscription
                </p>
              </div>
              <button
                onClick={onClose}
                className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 leading-[1.3]">
              Subscribe to the DEVSA calendar
            </h3>
            <p className="mt-2 text-sm font-light text-gray-500 leading-[1.6]">
              One click to subscribe — new events appear automatically in your calendar app, no manual downloads needed.
            </p>

            {/* One-click subscribe buttons */}
            <div className="mt-5 grid gap-3">
              <a
                href={googleSubscribeUrl}
                onClick={() => track('calendar_subscribe', { app: 'google', from: 'events' })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 transition-all hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-gray-100">
                  <GoogleCalendarIcon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-gray-900 leading-[1.3]">Google Calendar</p>
                  <p className="mt-0.5 text-[12px] font-normal text-gray-500 leading-[1.4]">
                    Opens Google Calendar and adds the subscription
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
              </a>

              <a
                href={webcalUrl}
                onClick={() => track('calendar_subscribe', { app: 'apple', from: 'events' })}
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 transition-all hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-gray-100">
                  <AppleCalendarIcon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-gray-900 leading-[1.3]">Apple Calendar</p>
                  <p className="mt-0.5 text-[12px] font-normal text-gray-500 leading-[1.4]">
                    Opens Calendar app directly on Mac and iPhone
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
              </a>

              <a
                href={outlookSubscribeUrl}
                onClick={() => track('calendar_subscribe', { app: 'outlook', from: 'events' })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 transition-all hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-gray-100">
                  <OutlookIcon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-gray-900 leading-[1.3]">Outlook</p>
                  <p className="mt-0.5 text-[12px] font-normal text-gray-500 leading-[1.4]">
                    Opens Outlook web and adds the subscription
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
              </a>
            </div>

            {/* Manual URL fallback */}
            <div className="mt-5 pt-4 border-t border-gray-100">
              <p className="text-[12px] font-medium text-gray-500 mb-2 uppercase tracking-widest">
                Or copy the URL manually
              </p>
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <code className="text-[13px] font-normal text-gray-500 truncate flex-1">/api/events/calendar</code>
                <button
                  onClick={copyIcalUrl}
                  className="inline-flex items-center justify-center shrink-0 h-7 w-7 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  title="Copy calendar URL"
                >
                  {copiedIcal ? (
                    <Check className="h-3.5 w-3.5 text-green-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <p className="mt-4 text-[11px] font-normal text-gray-400 leading-[1.6]">
              Powered by the DEVSA Community.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/**
 * How the calendar finds people: "The Calendar Is Open".
 *
 * Opens on the hook from Spotlight 3 ("> Missed another meetup?_"), then lists
 * every place the calendar actually turns up, each of them live:
 *
 *  - the iCal subscription (CalendarSubscribeModal);
 *  - the Monday Discord digest (app/api/events/weekly-digest, Mondays 15:00 UTC);
 *  - the day-before email to everyone who RSVP'd here (app/api/events/reminders);
 *  - and, for organizers, publishing straight to it.
 *
 * Under the heading, one line for builders: the open feeds (RSS at
 * /api/events/feed, iCalendar at /api/events/calendar, both filterable by
 * communityId, and the JSON schema at /api/events/feed/schema), documented in the
 * public devsanantonio/community-calendar-api repo. Change a claim here only after
 * checking it against those routes.
 *
 * The four ways sit in one row of four from xl (two by two below that), each a
 * sentence long. Rows with a top rule, not cards. The Spotlight 3
 * loop was tried beside this, and in the hero; both times the page read busier, and
 * the section reads better without it.
 */
function OpenCalendarBand({
  onSubscribe,
  onFeed,
  communityCount,
}: {
  onSubscribe: () => void
  onFeed: () => void
  communityCount?: number
}) {
  const action = "group/act inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-gray-900"
  const arrow = <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/act:translate-x-0.5 group-hover/act:-translate-y-0.5" />
  const ways: { key: string; icon: React.ReactNode; title: string; body: string; act?: React.ReactNode }[] = [
    {
      key: "calendar",
      icon: <CalendarPlus className="h-5 w-5" />,
      title: "In your calendar app",
      body: "Subscribe once in Google, Apple or Outlook. New events show up on their own.",
      act: <button onClick={onSubscribe} className={action}>Subscribe {arrow}</button>,
    },
    {
      key: "discord",
      icon: <DiscordIcon className="h-5 w-5" />,
      title: "On Discord, every Monday",
      // A non-breaking hyphen, so the channel name never splits across lines.
      body: "The week's events post in #community\u2011calendar every Monday morning.",
      act: <a href="/discord" target="_blank" rel="noopener noreferrer" className={action}>Join the Discord {arrow}</a>,
    },
    {
      key: "reminder",
      icon: <Mail className="h-5 w-5" />,
      title: "A reminder the day before",
      body: "RSVP to an event here, and we'll email you the day before so it doesn't slip by.",
    },
    {
      key: "publish",
      icon: <Plus className="h-5 w-5" />,
      title: "Run a group? Publish once.",
      body: "Live the moment you save, with a poster sized for socials.",
      act: <Link href="/organizers" className={action}>Add your event {arrow}</Link>,
    },
  ]

  return (
    <div className="page-shell mt-20 md:mt-28">
      <div className="border-t border-gray-200 pt-12 md:pt-16">
        {/* Rebuilt November 2026: the title in the site's heading style, not the terminal prompt and cursor (the
            same look Jesse turned down on the homepage's photographs). The builders' curl card became one line of
            links, and the Instagram, X and LinkedIn tile went: the homepage's Take It With You has the channels,
            and this row is about the calendar finding you. */}
        <div className="max-w-2xl">
          <h2 className="text-balance font-sans text-gray-900 leading-[0.95] text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[-0.03em]">
            Never Miss <span className="font-serif font-normal text-gray-500">the Room</span>.
          </h2>
          <p className="mt-5 text-lg md:text-xl leading-[1.45] text-gray-600">
            Every group publishes here, and the calendar comes to you: in your calendar app, on Discord every Monday,
            and by email the day before.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Building on it? The feeds are open, with no key: RSS, iCalendar and JSON
            {communityCount ? `, for all ${communityCount} groups` : ""}.{" "}
            <button onClick={onFeed} className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
              Feed and embed
            </button>
            {" · "}
            <a
              href="https://github.com/devsanantonio/community-calendar-api"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900"
            >
              The API on GitHub
            </a>
          </p>
        </div>

        <ul className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
          {ways.map((w) => (
            <li key={w.key} className="flex min-w-0 flex-col border-t border-gray-200 pt-5">
              <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                {w.icon}
              </span>
              <p className="mt-4 text-base font-semibold text-gray-900">{w.title}</p>
              <p className="mt-1.5 flex-1 text-[15px] font-light leading-[1.55] text-gray-600">{w.body}</p>
              {w.act && <div className="mt-3">{w.act}</div>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function CommunityEventsSection({
  featured,
  inList,
  communityCount,
}: {
  /**
   * Rendered on the server by app/events/page.tsx. Previously taken from this
   * component's own /api/communities fetch, which made the headline's
   * paragraph change wording after hydration — see the note on the page.
   */
  communityCount?: number
  /**
   * The featured-event band, rendered between this section's headline and its
   * list rather than above the whole page.
   *
   * A slot rather than an import, because what is featured rotates — it was
   * PySanAntonio, it is Startup + Tech Week — and the calendar should not have
   * to know which. The page decides; this decides where.
   *
   * Expects a slim strip (about 70px), shown under Subscribe at every width.
   * A full card here would push the calendar a screen down; see the band.
   */
  featured?: React.ReactNode
  /**
   * A strip that lives in the calendar itself: under the search box, above the
   * first date, as part of the list rather than the band (DreamTech's call,
   * December 2026). Hidden while a search or a day is picked, so it never sits
   * on top of results someone asked for. Also a slot, for the same reason.
   */
  inList?: React.ReactNode
}) {
  const [firestoreEvents, setFirestoreEvents] = useState<FirestoreEvent[]>([])
  const [isLoadingEvents, setIsLoadingEvents] = useState(true)
  const [allCommunities, setAllCommunities] = useState<TechCommunity[]>([])
  const speakersOpen = allCommunities.filter((c) => c.speakersOpen).length
  
  const [search, setSearch] = useState("")
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  // the DreamTech days someone has opened, by day key
  const [openDreamtech, setOpenDreamtech] = useState<string[]>([])
  const [showRssFeed, setShowRssFeed] = useState(false)
  const [showCalendarSubscribe, setShowCalendarSubscribe] = useState(false)
  const [showMobileCalendar, setShowMobileCalendar] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update current time every minute for live "Happening Now" detection
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  // Fetch events and communities from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsResponse, communitiesResponse] = await Promise.all([
          fetch('/api/events'),
          fetch('/api/communities'),
        ])
        if (eventsResponse.ok) {
          const data = await eventsResponse.json()
          setFirestoreEvents(data.events || [])
        }
        if (communitiesResponse.ok) {
          const data = await communitiesResponse.json()
          setAllCommunities(data.communities || [])
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setIsLoadingEvents(false)
      }
    }
    fetchData()
  }, [])

  // All events come from Firestore API
  const allEvents: MergedEvent[] = useMemo(() => {
    return firestoreEvents.map((event) => ({
      id: event.id,
      title: event.title,
      date: event.date,
      endTime: event.endTime,
      location: event.location,
      venue: event.venue,
      address: event.address,
      description: event.description,
      url: event.url,
      communityId: event.communityId,
      communityName: event.communityName,
      communityLogo: event.communityLogo,
      communityLogos: event.communityLogos,
      partnerNames: event.partnerNames,
      partnerLogos: event.partnerLogos,
      partners: event.partners,
      isOfficial: event.isOfficial,
      brand: event.brand,
      detailsUrl: event.detailsUrl,
      externalRsvpUrl: event.externalRsvpUrl,
      slug: event.slug,
      eventType: event.eventType,
      source: "firestore" as const,
    }))
  }, [firestoreEvents])

  /**
   * Everything that has not ended yet, sorted.
   *
   * The one source both the month picker and the list are built from. They
   * used to derive separately — the picker from every event, the list from
   * upcoming ones — so the picker marked past days as selectable and clicking
   * one produced an empty list. Deriving both from here means the picker can
   * only ever offer a day the list can actually show.
   *
   * Deliberately not narrowed by `search`: the picker's job is "which days
   * have events", and letting a search term erase dots would take away the
   * one control that shows what else is on.
   */
  const sortedEvents = useMemo(
    () => [...allEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [allEvents]
  )
  // effectiveEndMs ignores a missing, invalid, or inverted end time, so a
  // future event with bad end data is never hidden.
  const upcomingEvents = useMemo(
    () => sortedEvents.filter((event) => currentTime.getTime() < effectiveEndMs(event)),
    [sortedEvents, currentTime]
  )
  /**
   * Everything that has ended, for the picker's grey dots and for a past day
   * once somebody picks one. The list still opens on upcoming events only:
   * history appears when a past day is asked for, never by default.
   */
  const pastEvents = useMemo(
    () => sortedEvents.filter((event) => currentTime.getTime() >= effectiveEndMs(event)),
    [sortedEvents, currentTime]
  )
  const todayKey = localDayKey(currentTime)

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    // A picked day shows everything on it, ended or not; otherwise upcoming only.
    return (selectedDay ? sortedEvents : upcomingEvents)
      .filter((event) => {
        if (!normalizedSearch) return true
        /* Who is hosting, which is the most likely thing anybody types.
        
           The haystack was title, description and location only — so on a site
           whose whole pitch is "find your group", searching "Alamo Python" or
           "ACM" found nothing unless those words happened to appear in an event
           title, while the placeholder promised to search by name. Thirty-seven
           hosts have run events through this calendar and none of them were
           searchable by name.
        
           Community names are resolved from allCommunities rather than read off
           the event, because event.communityName is only set when the API
           joined one; the ids are always there. Venue joins location for the
           same reason — "Geekdom" is a venue on some records and a location on
           others. */
        const hostNames = (event.communityId || "")
          .split(",")
          .map((id) => id.trim())
          .filter(Boolean)
          .map((id) => allCommunities.find((c) => c.id === id)?.name || "")
          .join(" ")
        const partnerNames =
          event.partnerNames ||
          (event.partners || []).map((pp) => pp.name).join(" ")
        const base = [
          event.title,
          event.description,
          event.location,
          event.venue,
          event.communityName,
          event.communityId,
          hostNames,
          partnerNames,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
        /* Both forms, so "alamo python" matches the slug "alamo-python" and
           "defcongroup-sa" still matches itself. */
        const haystack = `${base} ${base.replace(/-/g, " ")}`
        return haystack.includes(normalizedSearch)
      })
      .filter((event) => !selectedDay || localDayKey(event.date) === selectedDay)
  }, [sortedEvents, upcomingEvents, search, selectedDay, allCommunities])

  /**
   * The same events, bucketed into the days they fall on.
   *
   * This is what turns the list from a column of near-identical cards into
   * something with rhythm — the date becomes a heading you scan past rather
   * than a 13px label repeated on every card. `filteredEvents` is already
   * sorted, so a single pass keeps the days and the events inside them in
   * order without a second sort.
   */
  const eventsByDay = useMemo(() => {
    const days: Array<{ key: string; events: MergedEvent[] }> = []
    for (const event of filteredEvents) {
      const key = localDayKey(event.date)
      const last = days[days.length - 1]
      if (last && last.key === key) last.events.push(event)
      else days.push({ key, events: [event] })
    }

    return days
  }, [filteredEvents])

  const hasActiveFilters = Boolean(search || selectedDay)

  const clearFilters = useCallback(() => {
    setSearch("")
    setSelectedDay(null)
  }, [])

  return (
    // id + scroll-mt so the featured event above can jump straight here past a
    // full screen of promo, without the fixed navbar covering the heading.
    <section
      id="community-calendar"
      className="relative scroll-mt-20 bg-white pb-16 sm:pb-24"
      data-bg-type="light"
    >
      {/* A band, not a hero, and no photograph in it.

          There was one — a Startup + Tech Week session, scrimmed from the left
          — added to give /events the visual footing the homepage and
          /buildingtogether have. It stopped earning that the moment the
          featured event moved up beside the headline: the band already has a
          picture in it, the partner's, and a second image behind the type was
          two things competing in a space that is meant to get somebody to the
          calendar.

          Losing it also loses the ramp, the blur and the flat mobile tint that
          existed only to hold copy over it, which is three layers and a 128KB
          download for a page whose job is a list. On flat #0a0a0a every ratio
          here is the one measured on the section grounds: body 9.96:1, eyebrow
          6.27:1.

          The asset stays at /photos/events-hero.webp. It is a good frame and
          nothing else uses it; if a photograph is ever wanted back here, that
          is the one, and the scrim it needs is in this file's history. */}
      {/* One column at every width, with the featured event as a strip
          under Subscribe.

          It was two columns from lg — the statement on the left, the featured
          card on the right — and the band took the viewport (min-h-dvh), on
          the argument that headline, verticals, Subscribe and a 430px card
          were a screenful of content. On a phone the same pair stacked and
          split the first screen, neither winning; the strip fixed that, and
          read better than the two-column layout on a laptop and a large
          monitor too, so it is the only form now.

          Without the card the band is short, so it no longer claims the
          screen. The worry that kept min-h-dvh — a sliver of the list under
          the band reading as an accident — does not apply at this height: on
          a MacBook Air the calendar takes the lower third of the first screen,
          unmistakably a second section rather than a sliver. */}
      {/* About three quarters of the screen from lg (November 2026), content centred: the hero reads as the page's
          opening, and the search box and the first date heading still show under it on a MacBook Air, so the
          first screen says this is the calendar. */}
      <div className="relative bg-[#0a0a0a] lg:flex lg:min-h-[calc(75svh-48px)] lg:items-center" data-bg-type="dark">
        {/* A little more room from 2xl, where a large monitor left the band
            looking pressed: still short enough that the calendar shows below
            it in the first screen. Laptops keep md:py-20. */}
        <div className="page-shell relative w-full py-16 md:py-20 lg:py-10 2xl:py-16">
          {/* Two columns from lg (November 2026): the words, and the community network on the right, every group
              joined to DEVSA, which is what "Every Group" means. The network draws once and then holds still, so it
              doesn't compete with the h1 the way the Spotlight 3 loop did when it sat here. */}
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
          <div className="min-w-0">
          <div className="space-y-4">
            {/* The page's h1. This section is the subject of /events, so the
                headline belongs here rather than on the featured-event promo
                above it, which rotates and is deliberately an h2.

                It read "Find Your Next Event. Build Your Network." That is the
                same construction as the home hero's "Find Your People. Build
                Your Future.", so a reader arriving on the home page's primary
                CTA got the same sentence shape twice, carrying less the second
                time. And "Build Your Network" promised a networking outcome —
                the vague-outcome register that came out of the metadata, out
                of /buildingtogether and out of the footer, because DEVSA's
                claim is the calendar and the room, not what happens to your
                career afterwards.

                The home page now says something specific twice: "this site is
                the one that stays current", and "if it is happening in San
                Antonio tech, it is here". This is the page where that is
                either true or false. The headline is the payoff. */}
            {/* Stops at 6xl now that it shares the band with the featured
                event. At 72px in a column this wide it wrapped to three lines;
                at 60px it breaks cleanly after "Every Group." — same reason
                PartnerCta's heading is capped. */}
            {/* Semibold with the upright Geist Serif accent, as the homepage and Building Together set headings
                (November 2026); it was black weight with a light italic "One". */}
            <h1 className="text-balance font-sans text-white leading-[0.95] text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[-0.03em]">
              Every Group.{" "}
              <span className="font-serif font-normal text-white/55">One Calendar.</span>
            </h1>
          </div>

          {/* One paragraph, not two.

              The second used to read "Focus on building, learning, and
              connecting with the people shipping the future. Part of Building
              Together — DEVSA's 501(c)(3) platform." Its first sentence named
              three things the calendar does not do differently from any other
              calendar, and the whole block sat between a reader and the events
              they came for — on a section already below a full-viewport promo.
              The attribution was the only load-bearing part, so it moved into
              the line above it. */}
          {/* The verticals, on the page that has to rank for them.

              The site's title, description and keywords all lead with Python,
              Linux, .NET, AI and the rest, and the home hero names the same
              twelve. /events named none of them — it said "every community",
              which matches nothing anybody types into a search box. These are
              the same twelve, in the same order, and each is backed by a live
              group; the mapping is in components/audience-lanes.tsx.

              The count is read from Firestore rather than written here. A
              hardcoded one is how the footer came to publish nine of
              twenty-three groups and the OG card ten of fifteen partners. It
              renders only once the fetch lands, so the sentence has to read
              correctly without it — hence the fallback clause rather than a
              number that pops in from nowhere. */}
          <div className="space-y-5 max-w-3xl mt-6">
            <p className="text-balance tracking-tight md:tracking-normal text-xl md:text-2xl text-white/70 leading-[1.4] font-light">
              {/* The why, tied to the homepage's (November 2026): one place that stays current, so a reader
                  doesn't miss the room. The verticals stay in the sentence, for search. "Groups and student orgs",
                  as the rest of the site says, not "communities". */}
              <strong className="font-semibold text-white">
                {communityCount
                  ? `All ${communityCount} groups and student orgs publish here`
                  : "San Antonio's tech groups and student orgs publish here"}
              </strong>
              : Python, Linux, .NET, AI, agents, game dev, UX, design, data, security, AWS, Google. One place that
              stays current, so you don&apos;t miss the room meant for you.
            </p>

            {/* Subscribing is the action this page exists to produce.

                It was a 13px button weighted exactly like "Add Event" beside
                it — and "Add Event" serves the twenty-odd people who organize,
                while this serves everybody else. Worse, the home page's claim
                for this site is that it is "the one that stays current", and
                subscribing is the mechanism that keeps that promise without
                the reader ever coming back. It is now the page's primary
                control, at the size the rest of the site gives a primary
                control, and it says what it does rather than naming a verb.

                The RSS footnote that sat under this row went to the band at
                the foot of the section, where the feed, the embed and
                organizer publishing are explained properly instead of as an
                aside nobody read. */}
            {/* One button, then the two secondary asks in one style (November 2026): a muted question and a bold
                link with an arrow. "Add your event" was an underlined link with a plus sign, and "Give a talk" a
                third style below it. "Run a group?" is the homepage's wording. */}
            <div>
              <button
                onClick={() => setShowCalendarSubscribe(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
              >
                <CalendarPlus className="h-4 w-4" />
                Subscribe to the calendar
              </button>
            </div>

            <div className="space-y-2 pt-2 text-sm text-white/70">
              <p>
                Run a group?{" "}
                <Link
                  href="/organizers"
                  className="group inline-flex items-center gap-1 font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
                >
                  Add your event
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </p>

            {/* The call for speakers, as the hero's second ask (November 2026). It was its own section, "Have a Talk
                in You?", after the calendar; the live count of groups looking is what made it persuasive, so it
                came with it. */}
            <p>
              Have a talk in you?{" "}
              {speakersOpen > 0
                ? `${speakersOpen} ${speakersOpen === 1 ? "group is" : "groups are"} looking for speakers. `
                : "Every group here needs speakers. "}
              <Link
                href="/give-a-talk"
                className="group inline-flex items-center gap-1 font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
              >
                Give a talk
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </p>
            </div>

            {/* The featured slot, under Subscribe. Still a slot — the
                calendar does not know what is in it, the page decides — and
                capped so a strip does not stretch across a wide monitor. */}
            {featured && <div className="max-w-xl pt-4">{featured}</div>}
          </div>
          </div>
          {/* Capped in height so the band stays short enough for the calendar to show in the first screen. */}
          <div className="hidden lg:flex lg:justify-end">
            <CommunityNetwork communities={allCommunities} className="h-auto w-full max-h-[440px]" />
          </div>
          </div>
        </div>
      </div>

      <div className="relative page-shell pt-12 sm:pt-16 lg:pt-10">

        {/* Mobile Calendar */}
        <div className="lg:hidden mb-8">
          <button
            onClick={() => setShowMobileCalendar(!showMobileCalendar)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-[13px] font-medium text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-50 w-full justify-center"
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            {showMobileCalendar ? 'Hide Calendar' : 'Show Calendar'}
            <motion.div animate={{ rotate: showMobileCalendar ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="h-3.5 w-3.5" />
            </motion.div>
          </button>
          <AnimatePresence>
            {showMobileCalendar && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="overflow-hidden"
              >
                <div className="pt-4">
                  <EventCalendar events={upcomingEvents} pastEvents={pastEvents} selectedDay={selectedDay} onSelectDay={setSelectedDay} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* minmax(0,1fr) rather than 1fr: a bare 1fr grid track floors at its
            content's min-content width, so one long unbroken string in a title
            could push the column wider than the grid and shove the rail off. */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left column: Search and Events.
          
              `min-w-0` is what stops this column stretching the page on a
              phone. A grid item defaults to `min-width: auto`, meaning it
              refuses to shrink below its content's min-content width — so a
              single wide row anywhere in the list widens the column, the column
              widens the grid, and every card on the page renders wider than the
              viewport with its right-hand side cut off.
          
              The grid already guards against this above lg, where the track is
              declared `minmax(0,1fr)` rather than `1fr` for exactly this
              reason. Below lg there is no explicit track, so the guard has to
              sit on the item. */}
          <div className="min-w-0 space-y-6">
            {/* Search bar */}
            <div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by event, group, venue or topic..."
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm font-normal text-gray-900 placeholder:text-gray-400 focus:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-all leading-normal"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <p className="text-[13px] font-normal text-gray-400">
                  {isLoadingEvents ? '...' : `${filteredEvents.length} ${!selectedDay ? 'upcoming ' : selectedDay < todayKey ? 'past ' : ''}event${filteredEvents.length !== 1 ? 's' : ''}`}
                </p>
                {selectedDay && (
                  <button
                    onClick={() => setSelectedDay(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 border border-gray-200 px-3 py-1 text-[13px] font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    <CalendarIcon className="h-3 w-3 text-gray-500" />
                    {formatDayShort(selectedDay)}
                    <span className="ml-0.5 text-gray-400">×</span>
                  </button>
                )}
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 border border-gray-200 px-3 py-1 text-[13px] font-medium text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    &quot;{search}&quot;
                    <span className="ml-0.5 text-gray-400">×</span>
                  </button>
                )}
              </div>
            </div>

            {inList && !search && !selectedDay && inList}

            {/* Events list.

                No longer a scroll container. It used to be
                `min-h-100 max-h-175 overflow-y-auto`, which put a second
                scrollbar inside a scrolling page: trackpad momentum got
                captured and released at the boundary, browser find-in-page
                could only reach the rendered slice, there was no way to link
                to a position, and the visible list was capped at ~700px no
                matter how tall the display was — a 27" monitor showed the same
                three cards a laptop did. The usual reason to accept all that
                is keeping a sidebar in view, and the sticky rail already does
                that. So the list flows into the page and the page scrolls. */}
            {isLoadingEvents ? (
              <div className="space-y-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-xl border border-gray-200 p-5 sm:p-6">
                    <div className="flex gap-4">
                      <div className="h-14 w-14 shrink-0 rounded-lg bg-gray-100" />
                      <div className="flex-1 space-y-2.5">
                        <div className="h-4 w-40 rounded bg-gray-100" />
                        <div className="h-5 w-3/4 rounded bg-gray-100" />
                        <div className="h-4 w-1/2 rounded bg-gray-50" />
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <div className="flex justify-between">
                        <div className="h-8 w-32 rounded bg-gray-50" />
                        <div className="h-8 w-28 rounded-lg bg-gray-100" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : eventsByDay.length === 0 ? (
              /* An empty state with somewhere to go.

                 Keyed on eventsByDay rather than filteredEvents, because the
                 pinned Texas Linux Fest days live only in the former. On
                 filteredEvents, searching "linux" or clicking November 6 in
                 the grid showed "no events" while the card that matched sat
                 one branch away — and the grid had just said that day had
                 something on it.

                 It used to say "No events found / Check back later for new
                 events!" and stop there — the one moment a visitor is most
                 likely to leave, offering them nothing. Which of the three
                 ways out leads depends on why the list is empty: if filters
                 are on, the likeliest fix is clearing them; if the calendar
                 is genuinely empty, the useful moves are subscribing so the
                 next event finds them, or adding one. */
              <div className="rounded-xl border border-dashed border-gray-300 px-6 py-14 text-center">
                <p className="text-base font-medium text-gray-700">
                  {hasActiveFilters ? "No events match your filters" : "No upcoming events yet"}
                </p>
                <p className="mx-auto mt-1.5 max-w-sm text-sm font-light leading-[1.6] text-gray-500">
                  {hasActiveFilters
                    ? "Try a different date or search term — there may be events on other days."
                    : "New events are added by the communities themselves. Subscribe and the next one lands in your calendar automatically."}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  {hasActiveFilters ? (
                    <>
                      <button
                        onClick={clearFilters}
                        className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-gray-800"
                      >
                        <X className="h-3.5 w-3.5" />
                        Clear filters
                      </button>
                      <button
                        onClick={() => setShowCalendarSubscribe(true)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-[13px] font-medium text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-50"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        Subscribe
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setShowCalendarSubscribe(true)}
                        className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-gray-800"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        Subscribe
                      </button>
                      <Link
                        href="/organizers"
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-[13px] font-medium text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add your event
                      </Link>
                    </>
                  )}
                </div>
              </div>
            ) : (
              /* The spine.

                 One dashed line down the whole list with a dot at each date,
                 borrowed from Luma's calendar. A run of days was rendering as
                 disconnected blocks — heading, cards, gap, heading, cards —
                 and the line is what makes the same content read as one
                 continuous calendar instead. It costs two absolutely
                 positioned elements and no layout.

                 The line lives on this container rather than on each day, so
                 it runs through the gaps between them; the dots live on the
                 days. Its left-1.75 (7px) is the center of a 14px dot sitting at
                 each section's left-0. */
              <div className="relative space-y-8">
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-2 left-1.75 top-2 w-px border-l border-dashed border-gray-200"
                />
                {eventsByDay.map((day) => {
                  /* DreamTech's sessions at Geekdom that day, as one card that opens (DreamtechDayCard). Searching, or
                     picking a day in the grid, asks for the events themselves, so nothing is folded then. */
                  const sessionOf = (event: MergedEvent) => {
                    const s = dreamtechSession(event.externalRsvpUrl)
                    return s && !s.at ? s : null
                  }
                  const dreamtech = hasActiveFilters ? [] : day.events.filter(sessionOf)
                  const folds = dreamtech.length > 1
                  const isOpen = openDreamtech.includes(day.key)
                  // Opened, the sessions stay together under their card; the day's other events come around them.
                  const dayEvents = folds
                    ? day.events.flatMap((event) => (event === dreamtech[0] ? (isOpen ? dreamtech : [event]) : sessionOf(event) ? [] : [event]))
                    : day.events
                  const relative = relativeDayLabel(day.key, currentTime)
                  /* Introduces the week once, above the first of its days that
                     is actually in the filtered list. See startup-week-band. */
                  const opensStartupWeek = isFirstStartupWeekDay(
                    day.key,
                    eventsByDay.map((d) => d.key),
                  )

                  return (
                    <section
                      key={day.key}
                      aria-labelledby={`day-${day.key}`}
                      className="relative pl-8 sm:pl-10"
                    >
                      {/* The dot, on the spine. */}
                      <span
                        aria-hidden
                        className="absolute left-0 top-1.25 h-3.5 w-3.5 rounded-full border-2 border-white bg-gray-300 ring-1 ring-gray-200"
                      />
                      {/* Not above a past day: its CTA is "Register for the week",
                          which a week that is over cannot honour. */}
                      {opensStartupWeek && day.key >= todayKey && <StartupWeekBand />}
                      {/* The date, in two weights on one line.

                          It was "Tuesday, October 6" at 24px black, a pill, a
                          hairline rule and an event count — four elements and
                          roughly 370px of hard floor, which is what used to
                          size the whole calendar and push every card past the
                          right edge of a phone.

                          Luma's form instead: the relative word when there is
                          one and a short date otherwise, bold, with the weekday
                          beside it in a lighter weight. It leads with what
                          somebody scans for — "Tomorrow" before "Tuesday" —
                          and nothing in it can set a minimum width, because
                          both halves wrap.

                          The count and the rule are gone. The spine does the
                          separating the rule was doing, and the count per day
                          was a number nobody asked for; the total is already
                          above the list. */}
                      <h2
                        id={`day-${day.key}`}
                        className="flex flex-wrap items-baseline gap-x-2.5 text-lg font-bold tracking-[-0.01em] text-gray-900 sm:text-xl"
                      >
                        {day.key < todayKey && (
                          <span className="self-center rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-widest text-gray-600">
                            Past
                          </span>
                        )}
                        <span>{relative ?? formatDayShort(day.key)}</span>
                        <span className="text-base font-normal text-gray-400 sm:text-lg">
                          {formatWeekday(day.key)}
                        </span>
                        <span className="sr-only">{formatDayHeading(day.key)}</span>
                      </h2>

                      <div className="space-y-5">
                        {dayEvents.map((event, index) => {
                          // A DreamTech session has a card of its own.
                          const session = dreamtechSession(event.externalRsvpUrl)
                          if (session && folds && event === dreamtech[0]) {
                            const status = getEventStatus(event, currentTime)
                            return (
                              <div key={`dreamtech-${day.key}`} className="space-y-5">
                                <DreamtechDayCard
                                  day={session.day}
                                  sessions={dreamtech.flatMap((e) => sessionOf(e) ?? [])}
                                  happening={dreamtech.some((e) => getEventStatus(e, currentTime) === "happening")}
                                  open={isOpen}
                                  onToggle={() => setOpenDreamtech((keys) => (isOpen ? keys.filter((k) => k !== day.key) : [...keys, day.key]))}
                                />
                                {isOpen && <DreamtechCard event={event} session={session} status={status} nextUp={false} />}
                              </div>
                            )
                          }
                          if (session) {
                            const status = getEventStatus(event, currentTime)
                            const nextUp = day.key === eventsByDay[0]?.key && index === 0 && status === "upcoming"
                            return <DreamtechCard key={event.id} event={event} session={session} status={status} nextUp={nextUp} />
                          }
                          // Support comma-separated communityIds for collaborative events
                          const communityIds = (event.communityId || '').split(',').map(id => id.trim()).filter(Boolean)
                          const eventCommunities = communityIds.map(id => {
                            const c = allCommunities.find((c) => c.id === id)
                            return { id, name: c?.name || event.communityName || id, logo: c?.logo || '' }
                          })
                          // Fallback to communityName/Logo from API response if no communities found
                          if (eventCommunities.length === 0 && event.communityName) {
                            eventCommunities.push({ id: event.communityId, name: event.communityName, logo: event.communityLogo || '' })
                          }
                          /* With no community on the record, the lead partner
                             is the host — which is what a Startup Week
                             activation is. Its mark moves to the plate and it
                             drops out of the "with" row, so nothing appears
                             twice. */
                          const allPartners = event.partners || []
                          const brand = getEventBrand(event.brand)

                          /* Who is hosting, as one list of marks.

                             A collaboration is a collaboration whoever the
                             parties are, and this card used to model three
                             different shapes of the same fact. Two community
                             groups put one logo on the plate and named both in
                             the label. Two partners put the first on the plate
                             and the rest down in the "with" row. A group and a
                             partner put the group on the plate and the partner
                             in the row. In none of those did it look like two
                             organizations had done something together, which
                             is the one thing the card needed to show.

                             One list now, communities first because they are
                             the hosts when both are present, and the same
                             overlapping stack /events/[slug] uses for the same
                             fact. The single-mark case is simply this list with
                             one thing in it.

                             Branded activations are excluded on purpose. The
                             three Startup Week events put the week's bolt on
                             the plate and bill everyone — communities included
                             — underneath, which is what puts DEF CON under
                             Access Granted rather than beside it. */
                          const communityMarks = eventCommunities.filter((c) => c.logo)
                          const collabMarks = brand || (event.isOfficial && communityIds.length === 0 && allPartners.length === 0)
                            ? []
                            : [...communityMarks, ...allPartners]
                          const isCollab = collabMarks.length > 1
                          /* DEVSA's own event: official, no group, no partner.
                             DEVSA is the host here, not a convener, so its mark
                             goes on the `By` line and the "With DEVSA" row
                             below would credit it twice. Without this the card
                             fell back to the record's "DEVSA Community" name and
                             the gradient placeholder — the detail page already
                             handled the case (DEVSA_HOST); the card did not. */
                          const devsaHosts =
                            !brand && Boolean(event.isOfficial) && communityIds.length === 0 && allPartners.length === 0

                          /* Kept for the single-mark case only: a lone partner
                             standing in as host still needs a light plate and
                             logoOnLight, because partner artwork is drawn for
                             white grounds where community marks are not. */
                          const hostPartner =
                            !brand && communityMarks.length === 0
                              ? allPartners[0]
                              : undefined

                          const brandCoHosts = brand
                            ? [...communityMarks, ...allPartners].filter(
                                (o) => o.id !== "sastw",
                              )
                            : []
                          /* DEVSA convened it, so DEVSA is credited — but in
                             the row, not the stack. Convening is not co-hosting,
                             and this is the page whose whole argument is that
                             DEVSA does not run the groups. Everyone who *is*
                             co-hosting is in the stack above, so for a plain
                             card the row now holds DEVSA or nothing. */
                          const rowPartners = brand
                            ? event.isOfficial
                              ? [{ id: "devsa", name: "DEVSA", logo: "/branding/devsa-logo.svg" }, ...brandCoHosts]
                              : brandCoHosts
                            : event.isOfficial && !devsaHosts
                              ? [{ id: "devsa", name: "DEVSA", logo: "/branding/devsa-logo.svg" }]
                              : []
                          /* The bolt rather than the horizontal lockup: the
                             plate is a 56px square, and the lockup is about
                             5:1, so it drew eight pixels tall in it. The bolt
                             is the week's mark at a shape the slot can hold. */
                          const primaryLogo = brand
                            ? "/sastw/bolt.svg"
                            : devsaHosts
                              ? "/branding/devsa-logo.svg"
                              : collabMarks[0]?.logo || event.communityLogo
                          const primaryName = devsaHosts ? "DEVSA" : eventCommunities[0]?.name || event.communityId
                          /* The label names everyone the stack shows, in the
                             same order, so the two halves of "whose event is
                             this" agree. It used to name only the communities,
                             which meant a group-and-partner collaboration read
                             as the group's event with a logo it never explained
                             sitting underneath. `truncate` handles the long
                             ones; three names is the practical ceiling anyway. */
                          const hostLabel = brand
                            ? "SA Startup + Tech Week"
                            : devsaHosts
                              ? "DEVSA"
                              : collabMarks.length
                              ? collabMarks.map((m) => m.name).join(" + ")
                              : primaryName
                          /* One number for one question: how many
                             organizations are behind this. It used to be
                             assembled from two different branches depending on
                             whether a community was present, because the hosts
                             and the partners lived in different places. They
                             are one list now, so this is its length — and on a
                             branded card the week's own co-hosts, which is what
                             the row below bills. */
                          const collabCount = brand
                            ? brandCoHosts.length + 1
                            : collabMarks.length
                          /* detailsUrl wins outright when set, which is safe
                             precisely because it is never set by accident —
                             unlike `url`, which 20 events carry alongside a
                             slug for their Meetup and Luma listings. */
                          const eventLink = event.detailsUrl || (event.slug ? `/events/${event.slug}` : event.url)
                          const leavesSite = Boolean(event.detailsUrl) || (!event.slug && Boolean(event.url))
                          const eventStatus = getEventStatus(event, currentTime)
                          const isNextUp = day.key === eventsByDay[0]?.key && index === 0 && eventStatus === "upcoming"

                          /* Defined once, placed twice.

                             Below xl the marks sit beside the text, where they
                             are the card's right-hand anchor. At xl the actions
                             rail already anchors that side, so a second column
                             of marks there takes width from the text for
                             nothing — the `By` line was truncating on a laptop
                             to make room for logos the rail could hold for
                             free. So at xl they move into the rail, above the
                             primary action.

                             One element, two mount points, each hidden at the
                             other's breakpoint. They are aria-hidden in both:
                             the line under the title already names every
                             organization in them, so announcing the marks as
                             well would read the hosts out twice. */
                          /* The host marks, inline on the `By` line, at every
                             width.

                             They have been three things on this card: a 64px
                             plate on the left, a stack on the right where Luma
                             puts artwork, and a stack at the top of the actions
                             rail. All three were a column, and a column of two
                             logo plates runs out — it reached about as far as
                             the venue line and left white space down the rest
                             of the card, while costing the `By` line enough
                             width to truncate the second host's name.

                             Inline, they touch the names they belong to, add no
                             height, cost no width, and read the same on a phone
                             and a monitor. It is also what Luma does, and the
                             reason it works there is the reason it works here:
                             a host mark is an annotation on a name, not a
                             picture of an event.

                             Round rather than square: at 24px a rounded
                             rectangle reads as a clipped logo where a circle
                             reads as a mark, which is why avatar stacks are
                             circles everywhere. */
                          const marksInline = (isCollab
                            ? collabMarks.slice(0, 3)
                            : [{ id: primaryName, name: primaryName, logo: primaryLogo }]
                          ).map((m) => {
                            const isPartner = allPartners.some((pp) => pp.id === m.id)
                            // No logo: the gradient fills the circle rather
                            // than sitting inside it as a padded square.
                            const placeholder = !m.logo || m.logo === "/devsa-gradient.svg"
                            return (
                              <span
                                key={m.id}
                                className={`relative inline-flex h-6 w-6 shrink-0 overflow-hidden rounded-full ring-2 ${
                                  isPartner ? "bg-white" : "bg-gray-950"
                                } ${brand ? "ring-[#0a0a0a]" : "ring-white"}`}
                              >
                                <Image
                                  src={m.logo || "/devsa-gradient.svg"}
                                  alt=""
                                  fill
                                  unoptimized
                                  className={
                                    placeholder
                                      ? "object-cover"
                                      : `object-contain p-1 ${
                                          isPartner
                                            ? logoOnLight({ id: m.id, name: m.name, type: "partner" })
                                            : ""
                                        }`
                                  }
                                  sizes="24px"
                                />
                              </span>
                            )
                          })

                          return (
                            /* A plain article. These cards used to be
                               `motion.article` with `initial={{opacity: 0}}`
                               and `whileInView`, and that made the content's
                               visibility depend on an IntersectionObserver
                               callback firing.

                               When it does not fire, the cards are still in the
                               DOM, still occupying their full height, and
                               drawing nothing. Printing the calendar is the
                               case that reaches real people: correct date
                               headings above blank white gaps, every event
                               missing. It also renders the page unverifiable in
                               a headless browser, which is how this was found —
                               all eight articles sat at
                               `opacity: 0; transform: translateY(10px)` with no
                               flag able to shake them loose.

                               The stagger had already been cut back twice for
                               being animation cost on a list people scan. It is
                               not worth a mechanism that can leave the page
                               blank, so it is gone rather than repaired. The
                               hover lift stays — that one is a real affordance
                               and it degrades to nothing. */
                            <article
                              key={event.id}
                              className={`group relative overflow-hidden rounded-xl border p-5 sm:p-6 transition-all duration-200 hover:shadow-md ${
                                brand
                                  ? "border-transparent"
                                  : eventStatus === "happening"
                                    ? "border-green-300 bg-green-50/30 hover:border-green-400"
                                    : "border-gray-200 bg-white hover:border-gray-300"
                              }`}
                              style={brand ? { backgroundColor: brand.surface } : undefined}
                            >
                              {/* The schematic field, for the one brand whose
                                  artwork expects to sit in a space rather than
                                  on one. Masked to an ellipse — tiled to the
                                  edges a grid stops being a hint and becomes
                                  wallpaper. */}
                              {brand?.grid && (
                                <div
                                  aria-hidden
                                  className="pointer-events-none absolute inset-0"
                                  style={{
                                    backgroundImage: `linear-gradient(${brand.grid.line} 1px, transparent 1px), linear-gradient(90deg, ${brand.grid.line} 1px, transparent 1px)`,
                                    backgroundSize: "22px 22px",
                                    WebkitMaskImage: brand.grid.fade,
                                    maskImage: brand.grid.fade,
                                  }}
                                />
                              )}
                              {brand && (
                                <span
                                  aria-hidden
                                  className="pointer-events-none absolute inset-y-0 left-0 w-1"
                                  style={{ backgroundColor: brand.accent }}
                                />
                              )}
                              {/* Two columns from xl.

                                  The card runs to roughly 900px on a wide
                                  display and every piece of content sat in the
                                  left 60% of it: a short title, a venue, two
                                  clamped lines of description. The actions were
                                  a full-width footer under a rule, which put
                                  "Add to Google · .ics" at the far left and
                                  "View Details" at the far right with half a
                                  card of nothing between them. Tall cards,
                                  empty cards.

                                  The actions become a rail instead, so the
                                  width is spent and the card is shorter.

                                  xl rather than lg deliberately: the calendar
                                  rail appears at lg, which is where this column
                                  is narrowest — around 600px — and taking 224
                                  of those for a second column would squeeze the
                                  description harder than the empty space ever
                                  cost. Below xl the stacked footer is still the
                                  right shape. */}
                              <div className="relative flex flex-col gap-4 xl:flex-row xl:items-start xl:gap-6">
                                {/* Text first, marks second.

                                    Luma anchors the right of every card with
                                    the event's own artwork. We will not have
                                    that — community artwork is inconsistent
                                    enough that curating it per event is the
                                    job of a branded card, the way Startup Week
                                    and Texas Linux Fest are handled — so the
                                    host marks take that position instead. Same
                                    composition, built from the asset we
                                    actually have, and it gives the text the
                                    full width of the card rather than starting
                                    it 80px in. */}
                                <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
                                {/* The host mark, on every viewport.

                                    Two changes. It was `hidden sm:block`, so it
                                    vanished on phones — the one width where the
                                    host is hardest to establish, and likely most
                                    of the traffic for "what's on tonight". And
                                    it was padded twice, `p-1.5` on the plate plus
                                    `p-1` on the image inside it, which left a
                                    48px box drawing about 28px of actual
                                    artwork. One layer of padding now, on a
                                    56px plate, so the mark reads at roughly
                                    twice the size without the card growing to
                                    match. `sizes` follows the box — it said 48px
                                    while the box changed, which is how a logo
                                    ends up soft. And it is no longer
                                    conditional. Rendered only when a logo
                                    existed, a community without one produced a
                                    card whose text began 72px left of every
                                    other card, breaking the left rail the
                                    column is read down. The detail page already
                                    falls back to the DEVSA mark for exactly
                                    this; the list does the same, so the rail
                                    holds and the card still reads as belonging
                                    to somebody. */}
                                {/* The plate is dark by default and community
                                    marks are chosen against that. A partner
                                    hosting takes a light plate instead: partner
                                    artwork is drawn for white grounds, and SA
                                    Startup Week's lockup is near-black — on
                                    gray-950 it disappears entirely. */}
                                {/* One plate, or a stack when more than one
                                    community is hosting.

                                    The card showed a single mark however many
                                    groups were behind an event — the names were
                                    joined with " + " in the label but only the
                                    first group's logo ever appeared, so a
                                    three-way collaboration looked like one
                                    group's meetup with a long title.

                                    The stack is the treatment /events/[slug]
                                    already uses for the same fact: overlapping
                                    plates with a ring, which is also why it
                                    fits — three marks take about 90px rather
                                    than the 190 a spread row needs, on a column
                                    that is only about 240px wide on a phone.
                                    Same idea in both places, so a collaboration
                                    looks like one on the card and on its page.

                                    Capped at three. Past that the stack stops
                                    reading and starts overlapping into mush,
                                    and the label already names everyone. */}
                                <div className="min-w-0 flex-1">
                                  {/* Time and host on one line, above the title.

                                      The host used to sit in the footer under a
                                      divider while its logo sat up here, so the
                                      two halves of one fact — whose event is
                                      this — were split across the card with the
                                      description in between. They're a unit now.

                                      `tabular-nums` so a column of times aligns
                                      on the colon instead of shifting with the
                                      width of each digit. */}
                                  {/* Time and status, muted, above the title.

                                      It used to be bold and share a line with
                                      the host, which put two different kinds of
                                      fact at the same weight and left the title
                                      third in the reading order. Nobody scans a
                                      calendar by time — they scan it by what,
                                      having already chosen the day from the
                                      heading above. So the time steps back, the
                                      pills join it, and the title gets the
                                      line to itself. */}
                                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                                    <time
                                      dateTime={event.date}
                                      className={`text-[13px] font-medium tabular-nums ${brand ? "text-white/70" : "text-gray-500"}`}
                                      style={brand ? { color: brand.accent } : undefined}
                                    >
                                      {formatTime(event.date)}
                                    </time>
                                    {/* Hidden on a phone, where the host name
                                        wraps to its own line and leaves the
                                        separator dangling after the time. The
                                        gap and the weight difference carry the
                                        distinction at that width; from sm the
                                        pair fits on one line and the dot is
                                        worth having. */}
                                    {/* The Collab pill is gone.

                                        It existed because the card showed one
                                        mark however many groups were hosting,
                                        so the collaboration had to be stated.
                                        The stack on the right shows all of them
                                        now and the line under the title names
                                        them — a third assertion of the same
                                        fact, competing for the one row that
                                        also carries status, and the first thing
                                        to wrap on a phone. collabCount still
                                        drives the stack. */}
                                    {eventStatus === "happening" ? (
                                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-600 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-widest text-white">
                                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                                        Happening Now
                                      </span>
                                    ) : eventStatus === "ended" ? (
                                      <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-widest ${brand ? "border-white/25 text-white/70" : "border-gray-200 bg-gray-100 text-gray-600"}`}>
                                        Ended
                                      </span>
                                    ) : isNextUp && (
                                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gray-900 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-widest text-white">
                                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                                        Next Up
                                      </span>
                                    )}
                                    {event.eventType && event.eventType !== 'in-person' && (
                                      <span className="inline-flex shrink-0 items-center rounded-full border border-gray-200 bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-widest leading-none text-gray-600">
                                        {event.eventType}
                                      </span>
                                    )}
                                  </div>

                                  {brand ? (
                                    <EventBrandLockup brand={brand} />
                                  ) : (
                                    <h3 className="mt-1.5 text-lg font-bold leading-tight tracking-[-0.01em] text-gray-900 transition-colors group-hover:text-gray-600 sm:text-xl">
                                      {event.title}
                                    </h3>
                                  )}

                                  {/* MapPin, not 📍. The emoji was the only one
                                      in an otherwise all-Lucide system: it drew
                                      differently on every platform, ignored
                                      `currentColor`, and sat at its own optical
                                      weight beside the icons around it. */}
                                  {/* "By …", under the title, the way Luma
                                      bills a host. Names only: the marks for
                                      the same organizations are the anchor on
                                      the right of this card, and showing both
                                      would be the same fact twice. */}
                                  <p className={`mt-2 flex min-w-0 items-center gap-2 text-[13px] font-medium ${brand ? "text-white/70" : "text-gray-600"}`}>
                                    <span aria-hidden className="flex shrink-0 -space-x-1.5">
                                      {marksInline}
                                    </span>
                                    <span className="truncate">By {hostLabel}</span>
                                  </p>

                                  <p className={`mt-1.5 flex items-center gap-1.5 text-[13px] font-normal leading-normal ${brand ? "text-white/60" : "text-gray-500"}`}>
                                    <MapPin className={`h-3.5 w-3.5 shrink-0 ${brand ? "text-white/40" : "text-gray-400"}`} aria-hidden />
                                    <span className="truncate">{event.venue || event.location}</span>
                                  </p>

                                  {/* Capped measure. The column is free to grow
                                      to ~900px on a wide display, which is a
                                      long run for two clamped lines of 14px
                                      text. */}
                                  <p className={`mt-2.5 max-w-2xl text-sm font-light leading-[1.6] line-clamp-2 ${brand ? "text-white/65" : "text-gray-500"}`}>
                                    {eventDescriptionToPlainText(event.description, { singleLine: true })}
                                  </p>

                                  {/* Co-hosting partners.
                                      
                                      The API has resolved `partnerLogos` for
                                      every event since co-hosting was added;
                                      nothing on the public site had ever read
                                      it, so a four-way activation looked
                                      identical to a single group's meetup.

                                      Each mark sits on its own white plate
                                      rather than straight on the card. Partner
                                      artwork is drawn for light backgrounds
                                      but the tints here vary by card state —
                                      white, green, pink — and a logo with a
                                      pale mark reads differently against each.
                                      A fixed plate makes the row look the same
                                      on all three. */}
                                  {rowPartners.length > 0 && (
                                    /* Fixed boxes, packed left.

                                       These were `flex-1` below sm, which is
                                       fine for three marks sharing a line and
                                       wrong for one: a single partner logo
                                       stretched to the full width of the
                                       content column and centered itself in it,
                                       so the same card looked tidy with three
                                       credits and random with one. That is the
                                       "logo floating in space" — it was never
                                       about the logo, it was about the box
                                       around it being elastic.

                                       Fixed width at every size instead, so a
                                       row of one, two or three reads the same
                                       way and wraps predictably when it has
                                       to. The label is inline again for the
                                       same reason: it only needed its own line
                                       when the boxes could not be relied on to
                                       be a known width. */
                                    <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                                      <span className={`shrink-0 text-[11px] font-medium uppercase tracking-widest ${brand ? "text-white/45" : "text-gray-400"}`}>
                                        With
                                      </span>
                                      {rowPartners.map((p) => (
                                        <span
                                          key={p.id}
                                          /* Height is the binding constraint,
                                             not width: a wordmark like Tech
                                             Bloc is comfortable in 80px, but a
                                             squarish mark is limited by the
                                             short side, and SA Startup Week's
                                             lockup is a bordered box with type
                                             inside it — widening would not move
                                             that type at all.

                                             No plate. A white box on an
                                             almost-white card drew an outline
                                             and spent width without separating
                                             anything, and three in a row read
                                             as a toolbar rather than a credit.
                                             The light marks are inverted by
                                             logoOnLight, not rescued by what is
                                             behind them. */
                                          className="relative inline-flex h-10 w-20 shrink-0 items-center justify-center sm:h-12 sm:w-24"
                                        >
                                          <Image
                                            src={p.logo}
                                            alt={p.name}
                                            fill
                                            unoptimized
                                            sizes="96px"
                                            /* DEVSA's mark is a filled black block
                                               where the others are open lettering, so
                                               at equal box size it read as twice their
                                               weight. Inset further to bring it into
                                               line.

                                               Which way a mark has to be flipped
                                               depends on what is behind it, and on a
                                               branded card that is near-black. Same
                                               list either way — logoOnDark is the
                                               mirror of logoOnLight, so a mark cannot
                                               be classified light for one surface and
                                               dark for the other.

                                               DEVSA is exempt from both. Its lockup is
                                               a dark plate with light content inside
                                               it, so it carries its own ground and
                                               reads on white and on black untouched.
                                               Flattened for a dark card it came out as
                                               a solid white rectangle — the plate
                                               inverted along with everything on it. */
                                            className={`object-contain ${
                                              p.id === "devsa" ? "p-2 sm:p-2.5" : "p-0.5 sm:p-1"
                                            } ${
                                              p.id === "devsa"
                                                ? ""
                                                : brand
                                                  ? logoOnDark({ id: p.id, name: p.name })
                                                  : logoOnLight({ id: p.id, name: p.name, type: "partner" })
                                            }`}
                                          />
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                </div>

                              {/* The actions: two groups, kept apart.

                                  Share used to sit inside the "Add to" row as
                                  if it were a third calendar, and in the 224px
                                  rail or on a phone it wrapped onto a line of
                                  its own, under the label it did not belong
                                  to. Now the calendar pair is one group and
                                  Share sits with View Details as the card's
                                  actions:

                                  - phone: "Add to · Google · .ics" on a line,
                                    then Share beside a full-width View Details
                                  - sm to xl: the calendar pair left, Share and
                                    View Details right
                                  - xl rail: View Details, Share under it at the
                                    same width, the calendar pair last

                                  flex-col-reverse puts the actions first in
                                  the rail without moving them in the DOM,
                                  where they belong after the quieter
                                  add-to-calendar controls. */}
                              <div className={`relative flex flex-wrap items-center justify-between gap-x-3 gap-y-3 border-t pt-4 xl:mt-0 xl:w-56 xl:shrink-0 xl:flex-col-reverse xl:flex-nowrap xl:items-stretch xl:justify-end xl:gap-3 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6 ${brand ? "border-white/15" : "border-gray-100"}`}>
                                {/* Nothing to add to a calendar once it is over. */}
                                {eventStatus === "ended" ? <span /> : (
                                <div className="flex items-center gap-1.5">
                                  <span className={`mr-0.5 text-[12px] font-normal ${brand ? "text-white/50" : "text-gray-500"}`}>Add to</span>
                                  <a
                                    href={buildCalendarLinks(event).googleUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${brand ? "border-white/20 bg-white/5 text-white/75 hover:bg-white/10" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"}`}
                                  >
                                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" aria-hidden>
                                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                    </svg>
                                    Google
                                  </a>
                                  <button
                                    onClick={() => downloadIcs(event)}
                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${brand ? "border-white/20 bg-white/5 text-white/75 hover:bg-white/10" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"}`}
                                    title="Download .ics for Apple Calendar or Outlook"
                                  >
                                    <CalendarPlus className="h-3.5 w-3.5" aria-hidden />
                                    .ics
                                  </button>
                                </div>
                                )}
                                <div className="flex w-full items-stretch gap-2 sm:w-auto xl:w-full xl:flex-col-reverse">
                                  {/* Save or share the event's 1080x1350 graphic,
                                      without opening the event first. Only for
                                      events with a page here: the graphic is
                                      built from the slug. */}
                                  {event.slug && (
                                    <ShareImageMenu
                                      slug={event.slug}
                                      title={event.title}
                                      text={event.title}
                                      url={`https://www.devsa.community/events/${event.slug}`}
                                      tone={brand ? "dark" : "light"}
                                      showCopyLink
                                      className="shrink-0 xl:w-full"
                                      buttonClassName="h-full justify-center px-3 text-[13px] xl:w-full xl:py-2"
                                    />
                                  )}
                                  {eventLink && (
                                    <Link
                                      href={eventLink}
                                      {...(leavesSite ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-[13px] font-medium transition-opacity sm:flex-none sm:py-2 xl:w-full xl:py-2.5 ${
                                        brand ? "hover:opacity-90" : "bg-gray-900 text-white hover:bg-gray-800"
                                      }`}
                                      style={brand ? { backgroundColor: brand.accent, color: brand.onAccent } : undefined}
                                    >
                                      View Details
                                      {leavesSite ? (
                                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                                      ) : (
                                        <span aria-hidden>&rarr;</span>
                                      )}
                                    </Link>
                                  )}
                                </div>
                              </div>
                              </div>
                            </article>
                          )
                        })}
                      </div>
                    </section>
                  )
                })}
              </div>
            )}
          </div>

          {/* Right column: Calendar */}
          <div className="hidden lg:block">
            {/* top-20 clears the fixed navbar (~49px) with air to spare. It was
                top-6, which tucked the calendar under the bar as soon as it
                stuck — unnoticed while the list scrolled inside its own box and
                the page barely moved. Now that the list flows into the page,
                this rail actually travels, so the offset has to be right. */}
            <div className="sticky top-20">
              <EventCalendar events={upcomingEvents} pastEvents={pastEvents} selectedDay={selectedDay} onSelectDay={setSelectedDay} />
            </div>
          </div>
        </div>
      </div>

      <OpenCalendarBand
        onSubscribe={() => setShowCalendarSubscribe(true)}
        onFeed={() => setShowRssFeed(true)}
        communityCount={communityCount}
      />

      {/* RSS Feed Modal */}
      <RssFeedModal open={showRssFeed} onClose={() => setShowRssFeed(false)} />

      {/* Calendar Subscribe Modal */}
      <CalendarSubscribeModal open={showCalendarSubscribe} onClose={() => setShowCalendarSubscribe(false)} />
    </section>
  )
}
