"use client"
import { DiscordIcon } from "@/components/icons/social-icons"

import { useState, useEffect, useMemo } from "react"
import type { GroupEvent } from "@/lib/group-events"
import { motion } from "motion/react"
import { logoOnDark } from "@/lib/logo-invert"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { type TechCommunity } from "@/data/communities"
import { SpeakerCallForm } from "@/components/speak/speaker-call-form"

import { 
  ArrowLeft,
  ArrowUpRight, 
  ExternalLink, 
  Globe, 
  Calendar, 
  MapPin, 
  ChevronDown,
} from "lucide-react"
import { 
  LinkedInIcon, 
  YouTubeIcon, 
  TwitchIcon, 
  FacebookIcon, 
  GitHubIcon 
} from "@/components/icons/social-icons"

// DEVSA Discord - all community organizers are in this server
const DEVSA_DISCORD = "/discord"

// Social icons
function MeetupIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M6.98.555a.518.518 0 00-.105.011.53.53 0 10.222 1.04.533.533 0 00.409-.633.531.531 0 00-.526-.418zm6.455.638a.984.984 0 00-.514.143.99.99 0 101.02 1.699.99.99 0 00.34-1.36.992.992 0 00-.846-.482zm-3.03 2.236a5.029 5.029 0 00-4.668 3.248 3.33 3.33 0 00-1.46.551 3.374 3.374 0 00-.94 4.562 3.634 3.634 0 00-.605 4.649 3.603 3.603 0 002.465 1.597c.018.732.238 1.466.686 2.114a3.9 3.9 0 005.423.992c.068-.047.12-.106.184-.157.987.881 2.47 1.026 3.607.24a2.91 2.91 0 001.162-1.69 4.238 4.238 0 002.584-.739 4.274 4.274 0 001.19-5.789 2.466 2.466 0 00.433-3.308 2.448 2.448 0 00-1.316-.934 4.436 4.436 0 00-.776-2.873 4.467 4.467 0 00-5.195-1.656 5.106 5.106 0 00-2.773-.807zm-5.603.817a.759.759 0 00-.423.135.758.758 0 10.863 1.248.757.757 0 00.193-1.055.758.758 0 00-.633-.328zm15.994 2.37a.842.842 0 00-.47.151.845.845 0 101.175.215.845.845 0 00-.705-.365zm-8.15 1.028c.063 0 .124.005.182.014a.901.901 0 01.45.187c.169.134.273.241.432.393.24.227.414.089.534.02.208-.122.369-.219.984-.208.633.011 1.363.237 1.514 1.317.168 1.199-1.966 4.289-1.817 5.722.106 1.01 1.815.299 1.96 1.22.186 1.198-2.136.753-2.667.493-.832-.408-1.337-1.34-1.12-2.26.16-.688 1.7-3.498 1.757-3.93.059-.44-.177-.476-.324-.484-.19-.01-.34.081-.526.362-.169.255-2.082 4.085-2.248 4.398-.296.56-.67.694-1.044.674-.548-.029-.798-.32-.72-.848.047-.31 1.26-3.049 1.323-3.476.039-.265-.013-.546-.275-.68-.263-.135-.572.07-.664.227-.128.215-1.848 4.706-2.032 5.038-.316.576-.65.76-1.152.784-1.186.056-2.065-.92-1.678-2.116.173-.532 1.316-4.571 1.895-5.599.389-.69 1.468-1.216 2.217-.892.387.167.925.437 1.084.507.366.163.759-.277.913-.412.155-.134.302-.276.49-.357.142-.06.343-.095.532-.094zm10.88 2.057a.468.468 0 00-.093.011.467.467 0 00-.36.555.47.47 0 00.557.36.47.47 0 00.36-.557.47.47 0 00-.464-.37zm-22.518.81a.997.997 0 00-.832.434 1 1 0 101.39-.258 1 1 0 00-.558-.176zm21.294 2.094a.635.635 0 00-.127.013.627.627 0 00-.48.746.628.628 0 00.746.483.628.628 0 00.482-.746.63.63 0 00-.621-.496zm-18.24 6.097a.453.453 0 00-.092.012.464.464 0 10.195.908.464.464 0 00.356-.553.465.465 0 00-.459-.367zm13.675 1.55a1.044 1.044 0 00-.583.187 1.047 1.047 0 101.456.265 1.044 1.044 0 00-.873-.451zM11.4 22.154a.643.643 0 00-.36.115.646.646 0 00-.164.899.646.646 0 00.899.164.646.646 0 00.164-.898.646.646 0 00-.54-.28z" />
    </svg>
  )
}

interface GroupPageClientProps {
  slug: string
  /* Read on the server for this request (page.tsx), so the group's name, description, links and meetups are
     in the HTML. This component used to fetch /api/communities and /api/events after load, and the server
     sent a spinner in their place: a search engine saw no heading and no events on any group page. */
  community: TechCommunity
  events: GroupEvent[]
  /* The directory's topics this group falls under (lib/community-topics.ts), linking to their pages. */
  topics: { label: string; slug: string }[]
}

export function GroupPageClient({ slug, community, events: firestoreEvents, topics }: GroupPageClientProps) {
  const router = useRouter()

  // Get events for this community
  const { upcomingEvents, pastEvents } = useMemo(() => {
    const now = new Date()
    now.setHours(0, 0, 0, 0)

    // Combine Firestore and static events for this community
    const allCommunityEvents: Array<{
      id: string
      title: string
      slug?: string
      date: string
      location: string
      description: string
      url?: string
    }> = []

    // Add Firestore events (supports comma-separated communityId for collab events)
    firestoreEvents
      .filter(e => {
        const ids = (e.communityId || '').split(',').map((id: string) => id.trim())
        return ids.includes(slug)
      })
      .forEach(event => {
        allCommunityEvents.push({
          id: event.id,
          title: event.title,
          slug: event.slug,
          date: event.date,
          location: event.location,
          description: event.description,
          url: event.url,
        })
      })

    const upcoming = allCommunityEvents
      .filter(e => new Date(e.date) >= now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    /* The whole history, not the first five.
    
       This was sliced to 5, which on the busiest groups showed a fifth of what
       they have run — Geeks&&Drinks and ATC have 24 events each on this
       calendar, ACM 13, Greater Gaming Society 12. Ten of the thirty-eight
       hosts are over the old cap.
    
       That depth is the argument for publishing here: a group's record lives on
       a page they do not have to maintain. Hiding four fifths of it made the
       page look like a thin listing instead of an archive. The list is still
       previewed rather than dumped — see PAST_PREVIEW below — but the count is
       stated either way. */
    const past = allCommunityEvents
      .filter(e => new Date(e.date) < now)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    return { upcomingEvents: upcoming, pastEvents: past }
  }, [firestoreEvents, slug])

  /* For the call for speakers (December 2026): the dates a speaker can pick, and whether the nights are online.
     Dates start tomorrow, so a night that is already under way or over isn't offered. "Online" only when every
     upcoming night says so in its location, which is how the admin records an online event. */
  const talkDates = useMemo(() => {
    const tomorrow = new Date()
    tomorrow.setHours(24, 0, 0, 0)
    return upcomingEvents
      .filter((e) => new Date(e.date) >= tomorrow)
      .slice(0, 6)
      .map((e) => new Date(e.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Chicago" }))
  }, [upcomingEvents])
  const onlineRe = /\b(online|virtual|discord|zoom|google meet|livestream)\b/i
  const talkOnline = upcomingEvents.length > 0 && upcomingEvents.every((e) => onlineRe.test(e.location || ""))
  const talkOnDiscord = talkOnline && upcomingEvents.some((e) => /devsa discord/i.test(e.location || ""))

  /* Past events fold away: six full cards were the tallest thing on the page and
     pushed the call for speakers out of sight. The heading keeps the count,
     which is the part that makes it a record. */
  const [pastOpen, setPastOpen] = useState(false)
  const firstEverDate = pastEvents.length
    ? new Date(pastEvents[pastEvents.length - 1].date)
    : null

  // A shared link to #speak: the section is in the server's HTML now, but the page's entrance animation
  // can move it after the browser's own jump, so scroll once more after first paint.
  useEffect(() => {
    if (community?.speakersOpen && window.location.hash === "#speak") {
      requestAnimationFrame(() => document.getElementById("speak")?.scrollIntoView())
    }
  }, [community])

  if (!community) {
    return (
      <main className="min-h-screen bg-white">
        <div className="page-shell py-20 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-4">Group Not Found</h1>
          <p className="text-lg text-gray-600 leading-relaxed mb-8">
            The community group you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white">
      {/* The hero, matching /events/[slug] and /about.

          This page opened on bg-gray-50 with the whole thing inside a
          rounded-2xl card on mx-auto max-w-4xl px-4 — its own ground, its own
          gutters, and a measure that lined up with nothing: not the navbar
          logo, and not the page it is reached from. It was also the last page
          on slate-*, while the rest of the site is gray-*.

          Same construction as the event page now. The body column is
          max-w-3xl with no mx-auto, which is what /about does, so the hero and
          everything under it share one left edge. */}
      <section className="relative bg-[#0a0a0a]" data-bg-type="dark">
        <div className="page-shell pb-10 pt-24 md:pb-14 md:pt-28">
          <motion.button
            initial={{ x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            onClick={() => router.back()}
            className="mb-8 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-white/55 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </motion.button>

          <motion.div
            initial={{ y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-7 sm:flex-row sm:items-center sm:gap-8"
          >
            {/* The original artwork, not the light-ground substitute. These
                marks were drawn for a dark background — logoSrcOnLight has no
                dark counterpart for exactly that reason. */}
            <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
              <Image
                src={community.logo}
                alt={community.name}
                fill
                className={`object-contain ${logoOnDark(community)}`}
                sizes="112px"
              />
            </div>
            <div className="min-w-0">
              {/* The marketing idiom, as on /buildingtogether: this is that page's
                  detail, not an event page. */}
              <p className="text-sm md:text-base font-medium text-white/55 uppercase tracking-[0.2em]">
                Community group
              </p>
              <h1 className="mt-3 text-balance font-sans text-4xl font-black leading-[0.98] tracking-[-0.02em] text-white md:text-5xl lg:text-6xl">
                {community.name}
              </h1>
              {/* The topics this group is filed under, each to its page ("Python in San Antonio"): the group
                  and topic pages linking both ways is how a search for the subject finds the group. */}
              {topics.length > 0 && (
                <p className="mt-4 text-sm text-white/60 md:text-base">
                  <span className="mr-2 font-mono text-xs uppercase tracking-widest text-white/50">Topics</span>
                  {topics.map((t, i) => (
                    <span key={t.slug} className="whitespace-nowrap">
                      {i > 0 && <span aria-hidden className="mx-1.5 text-white/30">·</span>}
                      <Link
                        href={`/buildingtogether/topics/${t.slug}`}
                        className="font-medium text-white/85 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white/70"
                      >
                        {t.label}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
              {/* While the call is open, one quiet line says so (December 2026). It was a "Pitch a talk" button
                  with an arrow, which existed only because the form sat far down the page; the form is now in
                  view (beside the content on desktop, right after About on a phone), so the line is a plain
                  link to it for anyone who wants to jump. */}
              {community.speakersOpen && (
                <a
                  href="#speak"
                  className="mt-6 inline-block text-sm text-white/60 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60"
                >
                  <span className="font-semibold text-white/85">Open call for speakers.</span> First talks welcome.
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <section data-bg-type="light">
        <div className="page-shell py-12 sm:py-16">
          <div className={community.speakersOpen ? "grid lg:grid-cols-[minmax(0,1fr)_440px] lg:grid-rows-[auto_1fr] lg:gap-x-14" : "max-w-3xl"}>
          <div className="min-w-0 max-w-3xl lg:col-start-1 lg:row-start-1">
          <motion.div
            initial={{ y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >

            {/* Section heads are the marketing eyebrow (design-system skill): this
                page belongs to /buildingtogether. They were the event page's mono
                idiom, which made it read as a different, smaller system. */}
            <div>
              <h2 className="mb-5 text-sm md:text-base font-medium uppercase tracking-[0.2em] text-gray-500">
                About
              </h2>
              <p className="whitespace-pre-wrap text-[17px] leading-[1.75] text-gray-600">
                {community.description}
              </p>
            </div>

          </motion.div>
          </div>

          {/* The call for speakers as its own panel while it's open (December 2026): on desktop in the right-hand
              column beside About and the events, from the first screen; on a phone straight after About, before
              Connect and the events. A light grey panel marks it as the place to act. Not sticky: with the form
              it is taller than a laptop screen, and a sticky panel that tall hides its own submit button. */}
          {community.speakersOpen && (
            <aside className="mt-12 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
              <div id="speak" className="scroll-mt-24 rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
                <p className="text-sm md:text-base font-medium uppercase tracking-[0.2em] text-gray-500">Call for speakers</p>
                <h2 className="mt-4 text-balance font-sans text-3xl font-black leading-[0.95] tracking-[-0.02em] text-gray-900 md:text-4xl">
                  Give a talk <span className="font-light italic text-gray-400">at</span> {community.name}.
                </h2>
                <SpeakerNote
                  text={
                    community.speakersNote ||
                    "Have something to share? First talks are welcome. Tell the organizers what you'd like to cover, and they'll reach out when there's a night that fits."
                  }
                />
                {talkOnline && (
                  <p className="mt-4 max-w-xl text-[17px] leading-[1.7] text-gray-600">
                    <span className="font-semibold text-gray-900">Talks are online.</span> You present by sharing your
                    screen, from wherever you are{talkOnDiscord ? ", on the DEVSA Discord" : ""}.
                  </p>
                )}
                {/* What the nights have been, so a speaker can see the room before pitching (December 2026). */}
                {pastEvents.length > 0 && (
                  <div className="mt-6 max-w-xl">
                    <p className="text-sm font-semibold text-gray-900">Recently at {community.name}</p>
                    <ul className="mt-2 space-y-1.5">
                      {pastEvents.slice(0, 3).map((e) => (
                        <li key={e.id} className="text-[15px] leading-snug text-gray-600">
                          <span className="font-mono text-xs uppercase tracking-wider text-gray-500">
                            {new Date(e.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Chicago" })}
                          </span>{" "}
                          {e.slug ? (
                            <Link href={`/events/${e.slug}`} className="text-gray-800 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-800">
                              {e.title}
                            </Link>
                          ) : (
                            e.title
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-7">
                  <SpeakerCallForm
                    communityId={community.id}
                    groupName={community.name}
                    question={community.speakersQuestion}
                    dates={talkDates}
                    stacked
                  />
                </div>
              </div>
            </aside>
          )}

          <div className="min-w-0 max-w-3xl lg:col-start-1 lg:row-start-2">
          <motion.div
            initial={{ y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Links section */}
            <div className="mt-12">
              <h2 className="mb-5 text-sm md:text-base font-medium uppercase tracking-[0.2em] text-gray-500">
                Connect
              </h2>
              <div className="flex flex-wrap gap-3">
                {community.website && (
                  <a
                    href={community.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-900 hover:text-white hover:border-gray-900"
                  >
                    <Globe className="h-4 w-4" />
                    Website
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {community.meetup && (
                  <a
                    href={community.meetup}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-[#ED1C40] hover:text-white hover:border-[#ED1C40]"
                  >
                    <MeetupIcon className="h-4 w-4" />
                    Meetup
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {community.luma && (
                  <a
                    href={community.luma}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-[#f59e0b] hover:text-white hover:border-[#f59e0b]"
                  >
                    <Calendar className="h-4 w-4" />
                    Luma
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {/* Always show Discord - link to community's Discord or DEVSA Discord */}
                <a
                  href={community.discord || DEVSA_DISCORD}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-[#5865F2] hover:text-white hover:border-[#5865F2]"
                >
                  <DiscordIcon className="h-4 w-4" />
                  Discord
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
                {community.twitter && (
                  <a
                    href={community.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-900 hover:text-white hover:border-gray-900"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                    X / Twitter
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {community.instagram && (
                  <a
                    href={community.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-linear-to-br hover:from-[#833AB4] hover:via-[#E1306C] hover:to-[#F77737] hover:text-white hover:border-transparent"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                    </svg>
                    Instagram
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {community.linkedin && (
                  <a
                    href={community.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2]"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                    LinkedIn
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {community.youtube && (
                  <a
                    href={community.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-[#FF0000] hover:text-white hover:border-[#FF0000]"
                  >
                    <YouTubeIcon className="h-4 w-4" />
                    YouTube
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {community.twitch && (
                  <a
                    href={community.twitch}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-[#9146FF] hover:text-white hover:border-[#9146FF]"
                  >
                    <TwitchIcon className="h-4 w-4" />
                    Twitch
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {community.facebook && (
                  <a
                    href={community.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]"
                  >
                    <FacebookIcon className="h-4 w-4" />
                    Facebook
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {community.github && (
                  <a
                    href={community.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-900 hover:text-white hover:border-gray-900"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    GitHub
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>

          {/* Events Section */}
          <motion.div
            initial={{ y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-8"
          >
            {/* Upcoming Events */}
            <div className="mt-4 border-t border-gray-200 pt-12">
              <h2 className="mb-5 text-sm md:text-base font-medium uppercase tracking-[0.2em] text-gray-500">Upcoming events</h2>

              {upcomingEvents.length === 0 ? (
                <p className="text-[17px] leading-[1.7] text-gray-600">
                  Nothing on the calendar yet. Check back, or follow them through the links above.
                </p>
              ) : (
                <div>
                  {upcomingEvents.map((event, index) => (
                    <EventCard 
                      key={event.id} 
                      event={event} 
                      isUpcoming
                      index={index}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Past Events, folded. The count is the heading, so the record shows
                without the list: N events going back to a date is the evidence of a
                group that shows up, and the strongest case for publishing here. */}
            {pastEvents.length > 0 && (
              <div className="mt-16 border-t border-gray-200 pt-12">
                <h2 className="mb-3 text-sm md:text-base font-medium uppercase tracking-[0.2em] text-gray-500">Past events</h2>
                <button
                  type="button"
                  onClick={() => setPastOpen((v) => !v)}
                  aria-expanded={pastOpen}
                  aria-controls="past-events"
                  className="group flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-[17px] leading-[1.7] text-gray-600">
                    <span className="font-semibold text-gray-900">{pastEvents.length} event{pastEvents.length !== 1 ? "s" : ""}</span> on the community calendar
                    {firstEverDate
                      ? `, going back to ${firstEverDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}`
                      : ""}
                    .
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-gray-900">
                    {pastOpen ? "Hide" : "Show"}
                    <ChevronDown className={`h-4 w-4 transition-transform ${pastOpen ? "rotate-180" : ""}`} />
                  </span>
                </button>
                {pastOpen && (
                  <div id="past-events" className="mt-6">
                    {pastEvents.map((event, index) => (
                      <EventCard key={event.id} event={event} isUpcoming={false} index={index} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>


          {/* The closing ask.

              It said "We're the bridge for a reason / Find Your Community",
              which is addressed to somebody who has not found one — on a
              page about a community they are already reading. It also put
              DEVSA's self-description at the end of someone else's page,
              which inverts the argument the rest of the site makes: the
              groups run themselves and DEVSA is the connective tissue. And
              its "Join Discord" button repeated the Connect section directly
              above it, which already carries this group's Discord or falls
              back to DEVSA's.

              Visually it was the only centered dark gradient box on a page
              that is otherwise left-aligned on one gutter, which is most of
              why it read as pasted in.

              What a reader actually wants after reading about one group is
              what else is on, so that is what it offers — framed as this
              group being one of many rather than as DEVSA being the reason
              they are. */}
          <motion.div
            initial={{ y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-16 border-t border-gray-200 pt-12"
          >
            <p className="text-sm md:text-base font-medium uppercase tracking-[0.2em] text-gray-500">
              One calendar
            </p>
            <h2 className="mt-5 text-balance font-sans text-3xl font-black leading-[0.95] tracking-[-0.02em] text-gray-900 md:text-4xl lg:text-5xl">
              {community.name} publishes to the
              <br className="hidden sm:block" /> community calendar.
            </h2>
            <p className="mt-4 max-w-xl text-[17px] leading-[1.7] text-gray-600">
              Every tech community group in San Antonio puts its events on one
              shared calendar, so you can find the rest of your week without
              checking six different pages.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-gray-700"
              >
                Community calendar
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/buildingtogether"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100"
              >
                All community groups
              </Link>
            </div>
          </motion.div>
          </div>
          </div>
        </div>
      </section>
    </main>
  )
}

interface EventCardProps {
  event: {
    id: string
    title: string
    slug?: string
    date: string
    location: string
    description: string
    url?: string
  }
  isUpcoming: boolean
  index: number
}

function EventCard({ event, isUpcoming, index }: EventCardProps) {
  const eventDate = new Date(event.date)
  const eventLink = event.slug ? `/events/${event.slug}` : event.url

  return (
    <motion.div
      initial={{ y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      // A row under a rule, like the site's other lists, not a grey box.
      className="group relative border-t border-gray-200 py-5"
    >
      {/* Past events are reachable now.

          They rendered as dead rows — styled like the upcoming ones, muted,
          and inert. The section above them argues that the count "is evidence
          of a group that shows up", which is the strongest thing this page
          says about a group; evidence nobody can open is just a number.

          The destination handles it: /events/[slug] shows an "Event ended"
          badge and gates the RSVP form on upcoming, so this does not drop
          anyone onto a form they cannot use.

          A stretched overlay rather than a second button. The loud pink
          "View Details" stays exclusive to upcoming events, because a past
          one should be reachable without competing with the next one. */}
      {eventLink && !isUpcoming && (
        <Link
          href={eventLink}
          className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-300"
          aria-label={`${event.title} — past event`}
        />
      )}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <time 
              className={`text-sm font-bold uppercase tracking-wide ${
                isUpcoming ? "text-[#ef426f]" : "text-gray-400"
              }`}
            >
              {eventDate.toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
                timeZone: "America/Chicago",
              })}
            </time>
            {isUpcoming && index === 0 && (
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c2304f]">
                Next up
              </span>
            )}
          </div>
          <h3
            className={`flex items-start gap-1.5 text-lg font-bold leading-tight transition-colors ${
              isUpcoming
                ? "text-gray-900"
                : `text-gray-600 ${eventLink ? "group-hover:text-gray-900" : ""}`
            }`}
          >
            {event.title}
            {eventLink && !isUpcoming && (
              <ArrowUpRight
                aria-hidden
                className="mt-1 h-4 w-4 shrink-0 text-gray-300 transition-all duration-200 group-hover:text-gray-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            )}
          </h3>
          <p className="mt-1 text-sm text-gray-500 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {event.location}
          </p>
        </div>
        {eventLink && isUpcoming && (
          <Link
            href={eventLink}
            className="shrink-0 inline-flex items-center justify-center rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-700"
          >
            View Details →
          </Link>
        )}
      </div>
    </motion.div>
  )
}

/**
 * An organizer's call-for-speakers note, typed as plain text in the admin, set so it reads at a glance
 * (December 2026). Lines starting with "-", "•" or "*" are bullets; a line like "Some possible topics: a; b; c"
 * (three or more items after a colon, split by semicolons) becomes its label and a bulleted list. Everything
 * else stays a paragraph, as typed.
 */
function SpeakerNote({ text }: { text: string }) {
  const blocks: ({ kind: "p"; text: string } | { kind: "ul"; label?: string; items: string[] })[] = []
  for (const raw of text.split(/\n+/)) {
    const line = raw.trim()
    if (!line) continue
    const bullet = line.match(/^[-•*]\s+(.*)$/)
    if (bullet) {
      const last = blocks[blocks.length - 1]
      if (last && last.kind === "ul" && !last.label) last.items.push(bullet[1])
      else blocks.push({ kind: "ul", items: [bullet[1]] })
      continue
    }
    const listed = line.match(/^([^:]{3,60}):\s*(.+)$/)
    const items = listed ? listed[2].split(/;\s*/).map((s) => s.replace(/[.;]\s*$/, "").trim()).filter(Boolean) : []
    if (listed && items.length >= 3) {
      blocks.push({ kind: "ul", label: listed[1], items })
      continue
    }
    blocks.push({ kind: "p", text: line })
  }
  return (
    <div className="mt-5 max-w-xl space-y-3 text-[17px] leading-[1.7] text-gray-600">
      {blocks.map((b, i) =>
        b.kind === "p" ? (
          <p key={i}>{b.text}</p>
        ) : (
          <div key={i}>
            {b.label && <p>{b.label}:</p>}
            <ul className="mt-1 list-disc space-y-1 pl-6">
              {b.items.map((it, j) => (
                <li key={j}>{it}</li>
              ))}
            </ul>
          </div>
        )
      )}
    </div>
  )
}
