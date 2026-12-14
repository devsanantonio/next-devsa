"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, animate, motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react"
import { ArrowDown, ArrowUpRight, Download, Mail, Play } from "lucide-react"
import { DREAMTECH_PATH } from "@/data/dreamtech/2027"
import { MORE_HUMAN_RECAP_VIDEO } from "@/data/events"

/**
 * The 2027 sponsor packet as a page (app/sponsor/page.tsx explains why it is link-only).
 *
 * Photo-led, December 2026. The headline is "Meet San Antonio's Builders", and the page used to answer it with
 * a diagram of logos. Now each section is a photograph of the rooms and one fact: the hero is a full room at
 * The Model, the record sits over the Access Granted keynote, Startup Week over its own stage. No captions say
 * who is in a photo or what they are doing (memory: never assert what a photo shows); the photos are the rooms,
 * the words beside them are the facts.
 *
 * Order, for a developer-relations reader who decides on stack first: the cover (the only place for the totals) ·
 * who you'll meet, by stack · what sponsors already built, then SA Startup + Tech Week, then the record by year ·
 * the four conferences, then DreamTech (DreamWeek's program, shown as context, never as a package) · the levels as
 * a selector · attendee lists, never · where the money goes, and the ask, over the closing photo.
 *
 * Each fact is said once, where it lands hardest (Dec 14, after a review found "80 seats" five times and the group
 * count four): the totals in the hero; "80 seats" on the conferences and the conference level; "connection" is the
 * page's one image for what DEVSA does (a "bridge" once appeared in two headings with nothing setting it up).
 *
 * Words this page holds to: "tech groups", every time; a 2027 conference is "80 seats", never "at capacity",
 * because it hasn't happened yet. Headings follow the design-system skill: Semibold, a Geist Serif clause, no
 * eyebrow; `font-black` for numbers and prices only.
 */

type Props = {
  groupCount: number
  stack: { label: string; short: string; groups: string[] }[]
  since2024: string
  thisYear: number | null
  ownEvents: number
  discord: number
  /** Whether the January 31, 2027 commit-by date is still ahead (app/sponsor/page.tsx works it out). */
  commitByOpen: boolean
}

const TEAL = "#00b2a9", PINK = "#ef426f", ORANGE = "#ff8200", AMBER = "#ffcf6a"
const EASE = [0.16, 1, 0.3, 1] as const
const PDF = "/sponsor/devsa-sponsor-packet-2027.pdf"
const MAIL = "jesse@devsanantonio.com"
const FORM = "/buildingtogether?path=partner&way=conference#get-involved"
const MAILTO = `mailto:${MAIL}?subject=${encodeURIComponent("DEVSA 2027 sponsorship")}`

/* ---------- pieces ---------- */

function H2({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl xl:text-7xl">
      {children}
    </h2>
  )
}

function Mute({ children }: { children: ReactNode }) {
  return <span className="font-serif font-normal text-white/70">{children}</span>
}

/** Rises into place the first time it scrolls into view. */
function Rise({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Counts up to `to` once it is in view. */
function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || !seen) return
    if (reduce) { el.textContent = to.toLocaleString("en-US") + suffix; return }
    const c = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: (v) => (el.textContent = Math.round(v).toLocaleString("en-US") + suffix) })
    return () => c.stop()
  }, [seen, to, suffix, reduce])
  return <span ref={ref} className="tabular-nums">{to.toLocaleString("en-US") + suffix}</span>
}

/** A video that plays only while on screen, muted and looped. */
function InViewVideo({ src, poster, className = "" }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const on = useInView(ref, { amount: 0.4 })
  const reduce = useReducedMotion()
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (on && !reduce) v.play().catch(() => {})
    else v.pause()
  }, [on, reduce])
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" className={className} />
}

/** A full-bleed photograph that drifts slightly as it scrolls past, with a scrim for the words over it. */
function Bleed({ src, position = "center", scrim, children }: { src: string; position?: string; scrim: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"])
  return (
    <section ref={ref} className="relative overflow-hidden" data-bg-type="dark">
      <motion.div aria-hidden className="absolute inset-x-0 -inset-y-[8%]" style={reduce ? undefined : { y }}>
        <Image src={src} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: position }} />
      </motion.div>
      <div aria-hidden className="absolute inset-0" style={{ background: scrim }} />
      <div className="relative">{children}</div>
    </section>
  )
}

/**
 * The sample of the video work four of the six levels promise: More Human Than Human's first-edition recap, filmed
 * by 434 MEDIA, which powered that edition in kind. 434 MEDIA is one of the media partners in DEVSA's network, not an
 * exclusive one, so the copy says "DEVSA's media partners" and names 434 MEDIA only as this video's maker (Jesse,
 * Dec 14). Credit it as a partner, never a sponsor, and call it a recap: it is not a sponsor's spotlight. The copy
 * answers the sponsor's one question, "do I get a video", and leaves the arrangement out.
 * It loads only on play, with the same poster /about uses.
 */
function SampleVideo() {
  const [playing, setPlaying] = useState(false)
  return (
    <div className="grid gap-8 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-12">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-neutral-900 ring-1 ring-white/10">
        {playing ? (
          <video autoPlay controls playsInline poster="/photos/about-poster.webp" className="absolute inset-0 h-full w-full">
            <source src={MORE_HUMAN_RECAP_VIDEO} type="video/mp4" />
          </video>
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full cursor-pointer" aria-label="Play the More Human Than Human recap">
            <Image src="/photos/about-poster.webp" alt="" fill sizes="(min-width:768px) 55vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            <span aria-hidden className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/15" />
            <span aria-hidden className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-gray-900 shadow-xl transition-transform group-hover:scale-110 md:h-20 md:w-20">
                <Play className="ml-1 h-7 w-7 fill-current md:h-8 md:w-8" />
              </span>
            </span>
          </button>
        )}
      </div>
      <div>
        <p className="text-4xl font-semibold tracking-[-0.02em] md:text-5xl">The Room, <span className="font-serif font-normal text-white/70">on Film</span>.</p>
        <p className="mt-5 text-lg leading-relaxed text-white/75">
          Sponsored conferences, build nights and speaker spotlights each get a video, filmed by DEVSA&rsquo;s media partners and <strong className="font-semibold text-white">yours to share</strong>. This one is More Human Than Human&rsquo;s recap, by 434 MEDIA.
        </p>
      </div>
    </div>
  )
}

/* ---------- the levels, highest first ---------- */

// Priced against comparable Texas and developer-community sponsorships in December 2026 (PyTexas, DevOpsDays
// Austin, DevFest, community hackathons): the conference title came down from $15,000 to $12,000 (PyTexas's top
// tier, for an exclusive "Presented by" on an 80-seat day), the calendar from $10,000 to $5,000 until visitor numbers
// back more, and Supporter at $2,500 is the floor; smaller amounts go through Donate. Seats are per year and capped
// per conference (the note under the list), because six founding sponsors at 10 seats each would fill an 80-seat room.
// The founding level's FM edition (Jesse, December 2026) replaced "your name on DEVSA FM's editions": DEVSA builds the
// scenes, so it needs no media partner. It stays DEVSA FM's look, with the sponsor's tools as the scenes' subject and
// "presented by" as the credit; only music licensed for commercial use; tick YouTube's "includes paid promotion".
// `focus` is the photo's object-position: the panel is wide and most of these photos are portrait, so without it
// a centered crop cuts off a speaker's head.
// `note` says who a level is for, and only that; `open` says what's left, and only that (they were one line, mixing
// "Up to 6" with "One pop-up, built around your speaker"). Update `open` the day a level sells: "Q1 taken · 3 open"
// is the honest way to show scarcity. `ask` finishes "Ask about …" on the panel's button and the email it writes.
// `right` sets the photo in the panel's right half on wide screens, fading into the panel on its left edge, for a photo
// whose subject would otherwise sit under the words. Every level uses it since Dec 14, each with one person mid-action and
// the face in the photo's top third, so it lands beside the title and price rather than behind the perks. A portrait photo fills
// the wide panel's whole width, so object-position alone can't move a subject sideways.
// (The conference and build-night photos before these were taken back from it: their faces sat behind the perks.)
// `lift` starts the photo's frame above the panel (a negative top), zooming it from the bottom up so a face that sits
// mid-photo rises beside the title, and the person reads as close as the speaker spotlight's. `zoom` scales the phone's
// photo strip around `focus`, for a strip that would otherwise take in someone else (the calendar photo's second builder).
type Level = { name: string; price: string; per: string; note: string; open: string; ask: string; color: string; photo: string; focus?: string; right?: string; lift?: string; zoom?: number; includes: string[]; proof?: string }

// The levels are a selector (December 2026): every name and price in one column, so they compare at a glance, and
// one level's perks at a time in a panel over a photo of the rooms. Two earlier forms read as a wall: seven rows with
// their perks run together on one line, then seven cards. Price order, highest first; "/ year" or "each" says which
// kind of level it is. Photos are backdrops, never captioned (memory: never assert what a photo shows).
const LEVELS: Level[] = [
  { name: "Founding sponsor", price: "$25,000", per: "/ year", note: "For companies backing DEVSA’s whole year", open: "6 of 6 open", ask: "founding sponsorship", color: TEAL, photo: "/hero/morehuman-9676.webp", focus: "78% 32%", right: "78% 50%", lift: "-48%", zoom: 1.6,
    // Neither the footer credit nor the founding list is built yet. "For good" is a standing promise: the founding list
    // keeps a company after it stops paying, because 2027 is the year DEVSA's sponsorship began and that stays true.
    includes: ["Your name in the footer of every page on devsa.community", "Listed for good as one of DEVSA’s founding sponsors", "A 5-minute talk at the conference you choose", "A table at every conference and 10 reserved seats a year", "Your logo first on the thank-you screen at every conference", "A documentary-style spotlight video on your team, yours to share too", "Your own DEVSA FM edition, 2½ hours live", "Featured on DEVSA’s socials through the year", "A quarterly report on the calendar, the conferences and your video’s views"] },
  { name: "A conference", price: "$12,000", per: "each", note: "For putting your name on a full day and a full room", open: "4 of 4 open · Feb, May, Aug, Sept–Oct", ask: "a conference", color: PINK, photo: "/hero/sastw-the-reading.webp", focus: "50% 22%", right: "50% 50%", lift: "-8%",
    // "Venues like Stable Hall" left the note (December 2026): Stable Hall is what sponsorship would make possible,
    // not a booked venue, and the cards above say Geekdom, 80 seats. Each conference gets a themed DEVSA FM edition;
    // the presenting sponsor gets one scene in it (the founding level gets a whole edition), under the same FM rules.
    proof: "Every DEVSA conference so far filled Geekdom’s 80 seats",
    includes: ["“Presented by” your name, as the only presenting sponsor", "Your name on the conference’s page, posters and share graphics", "A 5-minute opening from the stage", "A table and 6 reserved seats", "Your spotlight in the conference recap video", "The recap is yours to share, too", "Your scene in the conference’s DEVSA FM edition", "Promoted on the calendar, in Discord and on DEVSA’s socials", "A report on attendance, first-timers and the recap’s views"] },
  // A build night is builders at tables with laptops open and demos at the end. DEVSA brings a media team from its
  // local partners to film it, and the spotlight video is built into the price (Jesse, December 2026).
  { name: "A build night", price: "$7,500", per: "each", note: "For developer-relations teams putting their tools in builders’ hands, in person or on Discord", open: "Open, scheduled with you · or co-host, up to 3 companies at $3,500 each", ask: "a build night", color: ORANGE, photo: "/hero/ltai-talk.webp", focus: "60% 30%", right: "70% 50%", lift: "-30%",
    // the level a devrel team buys, so it points back at the two rooms above where sponsors' tools were in builders' hands
    proof: "Like SheBuilds and Zero to Agent, above",
    // The perks describe the full $7,500 night; co-hosting is the note's cheaper option. "What builders made", not
    // "made with your tools": DEVSA doesn't promise every demo uses the sponsor's product.
    includes: ["“Presented by” your name", "Your team leads or co-leads the session", "Your tools and credits in every builder’s hands", "Demos at the end of what builders made", "Promoted on the calendar, in Discord and on DEVSA’s socials", "A media team films a spotlight video on your team and tools", "The video is yours to share, too", "A report on attendance, the demos and the video’s views"] },
  // A sponsor's speaker at a custom DEVSA pop-up, promoted on every channel, with a media partner's spotlight video
  // for DEVSA's socials and YouTube (Jesse, December 2026). Deliberately not DEVSA TV: TVSA is public access and
  // non-commercial, so no package may promise or imply airtime there.
  { name: "A speaker spotlight", price: "$5,000", per: "each", note: "For teams with a speaker builders should hear: one pop-up, built around them", open: "Open, scheduled with you", ask: "a speaker spotlight", color: PINK, photo: "/hero/sastw-speaker-point.webp", focus: "50% 18%", right: "45% 50%",
    // "Promoted on every DEVSA channel" was dropped because it implied DEVSA TV; name the channels instead. The report
    // is counts only (attendance, views), never who came.
    includes: ["“Presented by” your name", "Your speaker at a custom DEVSA pop-up", "A talk that teaches, not a pitch, shaped with DEVSA", "Promoted on the calendar, in Discord and on DEVSA’s socials", "A media partner films a spotlight video on your speaker", "The video is yours to share, too", "A report on attendance and the video’s views"] },
  // What the calendar actually reaches (December 2026): /events and the event pages, about half the site's
  // visitors; the share graphics the site makes, which travel with every shared event link; and the Monday
  // calendar post in DEVSA's Discord. On another group's event card the credit is a small footer line, never a
  // logo on their event, and a group can opt out; none of these slots is built yet, so build them before selling it.
  { name: "Calendar sponsor", price: "$5,000", per: "/ year", note: "For being seen wherever people look for the next event", open: "1 of 1 open · one sponsor a year", ask: "the calendar", color: TEAL, photo: "/hero/techday2.webp", focus: "75% 30%", right: "80% 50%", lift: "-30%", zoom: 1.7,
    // Refresh each quarter from Vercel Web Analytics (unique visitors on /events and /events/[slug], production,
    // bots excluded): `vercel metrics vercel.analytics.page_view.count --aggregation unique/visitorId`.
    proof: "About 600 people a month on the calendar pages, November 2026",
    includes: ["“Supported by” your name on the calendar and every event page", "The only sponsor on the calendar, all year", "Your name on every event’s share graphic", "Your name on the Monday “This week” graphic in DEVSA’s Discord", "Your logo on the thank-you screen at every conference", "A table at one conference", "4 reserved seats a year", "A quarterly report on the calendar’s visitors"] },
  // The floor (Jesse, December 2026). A $1,000 Local level existed briefly, then was folded into Supporter, then
  // dropped: anything under $2,500 is a gift through Donate, linked under the list, not a sponsorship.
  { name: "Supporter", price: "$2,500", per: "/ year", note: "For companies that want to keep the rooms going", open: "Open to any number", ask: "supporting DEVSA", color: PINK, photo: "/hero/morehuman-9715.webp", focus: "50% 30%", right: "55% 50%", lift: "-48%",
    // The supporters list on devsa.community isn't built yet (a short section on /buildingtogether would do); build
    // it before selling this level. The thank-you screen is a slide in each conference's opening deck: founding
    // sponsors first and largest, then the calendar sponsor, then supporters, so the screen shows the levels.
    includes: ["Your name on DEVSA’s supporters list at devsa.community", "Your logo on the thank-you screen at every conference", "2 reserved seats a year", "A welcome post on DEVSA’s socials", "A year-end report on what your support made possible"] },
]

/** One level's perks over its photo, and the button that asks about it. */
function LevelPanel({ l, id }: { l: Level; id?: string }) {
  const mail = `mailto:${MAIL}?subject=${encodeURIComponent(`DEVSA 2027 sponsorship: ${l.name}`)}&body=${encodeURIComponent(`Hi Jesse,\n\nWe'd like to talk about ${l.ask} (${l.price} ${l.per}).\n\n`)}`
  return (
    <div id={id} className="relative isolate flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 md:min-h-[30rem] md:justify-end">
      {/* On a phone the photo is a strip above the words, fading into the panel, and the words sit on solid ground
          (Dec 14): behind the text it was both hard to see and a drag on the text's contrast. Wide screens keep the
          photo beside or behind the words, as below. */}
      <div aria-hidden className="relative h-64 overflow-hidden md:hidden">
        <Image src={l.photo} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: l.focus, transform: l.zoom ? `scale(${l.zoom})` : undefined, transformOrigin: l.focus }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(0deg,#171717 0%,rgba(23,23,23,0) 55%)" }} />
      </div>
      {l.right ? (
        <div aria-hidden className="absolute bottom-0 right-0 -z-10 hidden w-[46%] md:block" style={{ top: l.lift ?? 0 }}>
          <Image src={l.photo} alt="" fill sizes="30vw" className="object-cover" style={{ objectPosition: l.right }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(90deg,#171717 0%,rgba(23,23,23,0) 45%)" }} />
        </div>
      ) : (
        <Image src={l.photo} alt="" fill sizes="60vw" className="-z-10 hidden object-cover md:block" style={{ objectPosition: l.focus }} />
      )}
      <div aria-hidden className="absolute inset-0 -z-10 hidden md:block" style={{ background: `linear-gradient(0deg,#0a0a0a 0%,rgba(10,10,10,.9) 45%,rgba(10,10,10,${l.right ? ".35" : ".55"}) 100%)` }} />
      <div className="p-6 pt-0 md:p-10">
        <p className="text-3xl font-semibold tracking-[-0.02em] md:text-4xl">{l.name}</p>
        <p className={`mt-2 text-base text-white/75 ${l.right ? "max-w-xl md:max-w-md" : "max-w-xl"}`}>{l.note}</p>
        <p className="mt-4 whitespace-nowrap text-6xl font-black tabular-nums tracking-[-0.03em] md:text-7xl" style={{ color: l.color }}>
          {l.price} <span className="text-lg font-medium tracking-normal text-white/70">{l.per}</span>
        </p>
        <p className="mt-2 text-sm font-medium text-white/75">{l.open}</p>
        <ul className="mt-8 grid gap-x-10 gap-y-3 border-t border-white/15 pt-6 text-base text-white/85 sm:grid-cols-2 md:text-lg">
          {l.includes.map((x) => (
            <li key={x} className="flex gap-3">
              <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 flex-none rounded-full" style={{ background: l.color }} />
              {x}
            </li>
          ))}
        </ul>
        {l.proof && <p className="mt-6 text-sm font-medium md:text-base" style={{ color: l.color }}>{l.proof}</p>}
        <a href={mail} className="group mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100 sm:py-3">
          <Mail className="h-4 w-4" aria-hidden />
          Ask about {l.ask}
        </a>
      </div>
    </div>
  )
}

/** Every level in one column; the chosen one opens beside it (below it, on a phone). */
function Levels() {
  // Opens on the build night, the level a developer-relations team is likeliest to buy, rather than on $25,000.
  const [i, setI] = useState(() => LEVELS.findIndex((x) => x.name === "A build night"))
  const reduce = useReducedMotion()
  const l = LEVELS[i]
  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-[22rem_1fr] lg:gap-12">
      <div>
      <ol className="border-t border-white/15">
        {LEVELS.map((x, n) => {
          const on = n === i
          return (
            <li key={x.name} className="border-b border-white/15">
              <button
                type="button"
                onClick={() => setI(n)}
                aria-expanded={on}
                aria-controls={`level-panel level-panel-${n}`}
                className={`group relative flex w-full items-baseline justify-between gap-4 py-5 pl-5 text-left transition-colors ${on ? "text-white" : "text-white/60 hover:text-white"}`}
              >
                <span aria-hidden className={`absolute top-1/2 left-0 h-6 w-1 -translate-y-1/2 rounded-full transition-opacity ${on ? "opacity-100" : "opacity-0"}`} style={{ background: x.color }} />
                <span className="text-lg font-semibold tracking-[-0.01em] md:text-xl">{x.name}</span>
                <span className="whitespace-nowrap font-black tabular-nums" style={on ? { color: x.color } : undefined}>
                  {x.price} <span className="text-xs font-medium text-white/60">{x.per}</span>
                </span>
              </button>
              {on && <div className="pb-6 lg:hidden"><LevelPanel l={x} id={`level-panel-${n}`} /></div>}
            </li>
          )
        })}
      </ol>
      {/* The panel shows one level at a time, so a side-by-side view (and one that Cmd+F and print can read) is the PDF's two levels slides. */}
      <a href={`${PDF}#page=7`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
        Compare all six side by side, in the PDF <ArrowUpRight className="h-4 w-4" aria-hidden />
      </a>
      </div>
      <div className="hidden lg:block">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={l.name}
            className="h-full"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <LevelPanel l={l} id="level-panel" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

const CONFERENCES = [
  { q: "Q1 · Feb 2027", mark: "/sponsor/mark-4.webp", href: "/events/morehumanthanhuman", d: "AI for developers and engineers building agents.", video: "/sponsor/more-human-head.mp4", poster: "/conferences/more-human-poster.webp" },
  { q: "Q2 · May 2027", mark: "/sponsor/mark-1.webp", href: "/events/the-model", d: "AI for creators, founders and builders.", photo: "/conferences/the-model/stage-wide.webp" },
  { q: "Q3 · Aug 2027", mark: "/sponsor/mark-2.webp", href: "/events/access-granted", d: "Security, hands on: the room where people take technology apart.", video: "/access-granted/padlock-loop.mp4", poster: "/access-granted/padlock-loop-poster.webp" },
  { q: "Q4 · Sept–Oct 2027", mark: "/sponsor/mark-3.webp", href: "/events/pysanantonio", d: "The city’s Python conference, back for year three.", video: "/pysa/mascot-clip.mp4", poster: "/pysa/mascot-video-poster.webp" },
]

/* ---------- the page ---------- */

/** A topic with this many groups gets a tile in "The Builders in the Room"; smaller ones share one line. */
const TILE_MIN = 3
/** Topic labels that stay capitalized mid-sentence ("Plus groups for Linux, data, …"). */
const PROPER = /^(Linux|Python|\.NET|Ruby|JavaScript|UI\/UX|Bitcoin|AI)$/

/** "a, b and c" */
function listJoin(xs: string[]): string {
  return xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`
}

/** Instagram and LinkedIn followers, as counted Dec 9, 2026 ("How we counted" below). Update both when refreshed. */
const INSTAGRAM = 1010
const LINKEDIN = 755

export function SponsorPage({ groupCount, stack, since2024, thisYear, ownEvents, discord, commitByOpen }: Props) {
  const reduce = useReducedMotion()
  const since = parseInt(since2024.replace(/\D/g, ""), 10) || 600
  // The hero's third stat is everyone DEVSA reaches, not one platform (Dec 14): Discord (live) + Instagram + LinkedIn.
  // A person on two platforms counts twice, hence "followers", not "people". The breakdown is in the record section.
  const followers = discord + INSTAGRAM + LINKEDIN
  // Mixed topics never gets a tile (Dec 14): the tiles show subjects, and it isn't one. It closes the line instead.
  const subjects = stack.filter((t) => t.label !== "Mixed topics")
  const mixed = stack.some((t) => t.label === "Mixed topics")
  const tiles = subjects.filter((t) => t.groups.length >= TILE_MIN)
  const rest = subjects.filter((t) => t.groups.length < TILE_MIN)

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      {/* 1 · the cover: a full room, and the headline over it */}
      <Bleed
        src="/hero/sastw-room-tables.webp"
        position="center 48%"
        scrim="linear-gradient(90deg,rgba(10,10,10,.55) 0%,rgba(10,10,10,.3) 50%,rgba(10,10,10,0) 80%),linear-gradient(0deg,#0a0a0a 0%,rgba(10,10,10,.8) 18%,rgba(10,10,10,.5) 48%,rgba(10,10,10,.3) 78%,rgba(10,10,10,.55) 100%)"
      >
        {/* The photo is portrait, so a wide screen sees a band of it: 48% keeps the back row's heads below the nav and the
            front row clear of the gradient across MacBook Air window heights (830–956px). The scrim goes solid only in the last sixth and the bottom padding is
            tighter, so the photo carries down past the buttons instead of a black band (Dec 14). A second layer darkens the left, where
            the words sit, and leaves the right of the room bright; a phone, where the words cross the whole photo, gets one more
            shade. Measured: the headline's brightest spots stay above 4.5:1 at every size, so it reads as body text would (Dec 14). */}
        <div aria-hidden className="absolute inset-0 bg-[#0a0a0a]/40 md:hidden" />
        <div className="page-shell relative flex min-h-dvh flex-col justify-end pb-10 pt-32 md:pb-12">
          <h1 className="max-w-5xl font-sans text-6xl font-semibold leading-[0.92] tracking-[-0.03em] [text-shadow:0_2px_30px_rgba(0,0,0,.5)] sm:text-7xl md:text-8xl xl:text-[7.5rem]">
            {[{ w: "Meet" }, { w: "San" }, { w: "Antonio’s" }, { w: "Builders", serif: true }].map(({ w, serif }, i) => (
              <motion.span
                key={w}
                className="mr-[0.22em] inline-block last:mr-0"
                initial={reduce ? false : { opacity: 0, y: "0.4em" }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.15 + i * 0.1, ease: EASE }}
              >
                {serif ? <><span className="font-serif font-normal text-white/80">{w}</span>.</> : w}
              </motion.span>
            ))}
          </h1>
          <motion.div
            className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
          >
            <div>
              <p className="max-w-2xl text-xl leading-relaxed text-white/90 [text-shadow:0_1px_16px_rgba(0,0,0,.5)] md:text-2xl">
                Four conferences a year and one channel for the city&rsquo;s tech groups. <strong className="font-semibold text-white">Sponsor 2027 and put your tools in their hands.</strong>
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#levels" className="group inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100 sm:py-3">
                  See the levels
                  <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                </a>
                <a href={PDF} download className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-black/30 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:border-white/60 sm:py-3">
                  <Download className="h-4 w-4" />
                  Download the PDF
                </a>
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-6 border-t border-white/20 pt-6">
              {[
                { n: groupCount, l: "tech groups" },
                { n: since, l: "events since 2024", s: "+" },
                { n: followers, l: "followers" },   // one line, so the three numbers sit level; the breakdown is in the record below
              ].map((x) => (
                <div key={x.l} className="flex flex-col-reverse">
                  <dt className="mt-1 text-sm text-white/70">{x.l}</dt>
                  <dd className="text-3xl font-black tracking-tight md:text-4xl"><Count to={x.n} suffix={x.s} /></dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </Bleed>

      {/* 2 · who you'll meet: the words and the stack on the left, the rooms on the right. This was two sections,
          three roles with photos and then the stack beside a sticker-covered laptop, both answering "who is in the
          room" (merged Dec 14). The stack is the answer a developer-relations reader came for, so it carries it. */}
      {/* "The Builders in the Room" names what every level sells: presence in the room, face to face. Tried and dropped
          on Dec 14: "Meet Them by Stack" ("stack" is a buyer's word, not how DEVSA talks) and "Where They Meet". The photos are the
          people doing the work: a room listening, then builders at their laptops. Not a group under a company's banner,
          which would read as that company's credit on a sponsorship page (Dec 14).
          "Most sponsorships put you in front of executives…" headed this section briefly (Dec 14) and came out: the
          buyer here is a developer-relations team, whose alternatives (PyTexas, DevOpsDays, hackathons) already reach
          developers, so the contrast wasn't true for them, and it stood between the hero and the stack they came for. */}
      <section className="py-20 md:py-28" data-bg-type="dark">
        <div className="page-shell">
          <Rise>
            <H2>The Builders <Mute>in the Room</Mute>.</H2>
          </Rise>
        </div>
        <div className="page-shell mt-14 grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <div>
            <Rise>
              <p className="max-w-2xl text-lg leading-relaxed text-white/75 md:text-xl">
                San Antonio never lacked builders. It lacked anything connecting them. <strong className="font-semibold text-white">DEVSA is that connection</strong>, free to every tech group in the city: learners finding their way in, the organizers who run the groups, and the engineers, analysts and designers who fill the rooms.
              </p>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75 md:text-xl">
                San Antonio is the seventh-largest city in the US and one of its largest cybersecurity and military hubs.
              </p>
            </Rise>
            {/* Tiles, not the full list (Dec 14): twelve topics ran two screens, and the six with one or two groups made
                a 31-group community read thin. A topic gets a tile at TILE_MIN groups, from the live directory, so one
                grows into a tile with no edit here; the rest are one line, and the full list is the directory's. */}
            <div className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {tiles.map((t, i) => (
                <Rise key={t.label} delay={i * 0.05} className="border-t border-white/15 pt-4">
                  <p className="flex items-baseline justify-between gap-4">
                    <span className="text-lg font-semibold">{t.label}</span>
                    <span className="font-black tabular-nums text-2xl" style={{ color: [TEAL, PINK, ORANGE][i % 3] }}>{t.groups.length}</span>
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{t.groups.join(" · ")}</p>
                </Rise>
              ))}
            </div>
            <p className="mt-10 max-w-2xl border-t border-white/15 pt-6 text-base leading-relaxed text-white/75">
              {rest.length > 0 && <>Plus groups for {listJoin(rest.map((t) => (PROPER.test(t.short) ? t.short : t.short.toLowerCase())))}{mixed ? ", and community groups that cover a mix of topics" : ""}. </>}
              <Link href="/buildingtogether/topics" className="inline-flex items-center gap-1 font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                See all {groupCount} tech groups by topic <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </p>
          </div>
          <div className="relative">
            <div className="grid grid-cols-2 gap-4 lg:sticky lg:top-24">
              <Rise className="relative col-span-2 aspect-16/10 overflow-hidden rounded-2xl">
                <Image src="/hero/sastw-listening.webp" alt="" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
              </Rise>
              <Rise delay={0.1} className="relative aspect-4/5 overflow-hidden rounded-2xl">
                <Image src="/hero/sastw-stickers.webp" alt="" fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover" />
              </Rise>
              <Rise delay={0.18} className="relative aspect-4/5 overflow-hidden rounded-2xl">
                <Image src="/hero/replay7.webp" alt="" fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover" />
              </Rise>
            </div>
          </div>
        </div>
      </section>

      {/* 3 · the proof: what sponsors already built with DEVSA, then Startup Week, then the record by year under it */}
      <section className="pb-20 pt-4 md:pb-28" data-bg-type="dark">
        <div className="page-shell">
          <Rise>
            <H2>Already Built <Mute>With DEVSA</Mute>.</H2>
          </Rise>
          <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-8">
            {[
              { img: "/photos/shebuilds-8o8a0032.webp", when: "Mar 8, 2026 · with Lovable", t: "SheBuilds", d: "Lovable started it worldwide. Anthropic and Stripe put credits in builders’ hands. DEVSA brought San Antonio’s builders, and they shipped." },
              { img: "/sponsor/zero-to-agent-room.webp", when: "Apr 25, 2026 · Vercel Global Build Week", t: "Zero to Agent", d: "DEVSA was the official San Antonio community partner: builders shipped AI agents with the Vercel AI SDK, v0 and AI Gateway." },
            ].map((c, i) => (
              <Rise key={c.t} delay={i * 0.1}>
                <div className="group">
                  <div className="relative aspect-3/2 overflow-hidden rounded-2xl">
                    <Image src={c.img} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                  <p className="mt-5 text-sm font-medium" style={{ color: ORANGE }}>{c.when}</p>
                  <p className="mt-1 text-2xl font-semibold">{c.t}</p>
                  <p className="mt-2 max-w-xl leading-relaxed text-white/70">{c.d}</p>
                </div>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      {/* 4 · SA Startup + Tech Week, over its own stage, with the record by year closing it. The record had its own
          section over the Access Granted keynote; the hero carries the totals, so the years are a line here (Dec 14). */}
      <Bleed
        src="/photos/sastw-2026-the-model-r00.webp"
        scrim="linear-gradient(90deg,#0a0a0a 0%,rgba(10,10,10,.9) 40%,rgba(10,10,10,.4) 100%),linear-gradient(0deg,#0a0a0a 0%,transparent 30%,transparent 80%,#0a0a0a 100%)"
      >
        <div className="page-shell py-24 md:py-36">
          <Rise className="max-w-5xl">
            <H2>DEVSA Ran the Tech Track <Mute>at SA Startup&nbsp;+ Tech&nbsp;Week</Mute>.</H2>
            <p className="mt-6 text-lg leading-relaxed text-white/80 md:text-xl">SA Startup + Tech Week 2026, the week&rsquo;s eleventh year.</p>
          </Rise>
          <Rise delay={0.1}>
            <p className="mt-14 font-black leading-none tracking-[-0.05em]" style={{ color: AMBER }}>
              <span className="text-[7rem] md:text-[12rem]"><Count to={723} /></span>
              <span className="ml-4 text-3xl tracking-tight text-white/80 md:text-5xl">of 1,137</span>
            </p>
            <p className="mt-4 text-2xl font-semibold md:text-3xl">tech-track registrants came for the first time</p>
          </Rise>
          <div className="mt-16 grid max-w-4xl gap-8 sm:grid-cols-3">
            {[
              { n: 12, t: "events at the Rand", d: "PySanAntonio II, Access Granted, The Model and nine tech groups" },
              { n: 1, t: "computer drive at the Central Library", d: "Give-a-LOT, with learnOPENtech and LaunchSA" },
              { n: 7, t: "speakers at Texas Public Radio", d: "sent by DEVSA to the week’s anchor venue" },
            ].map((s, i) => (
              <Rise key={s.t} delay={i * 0.08} className="border-t border-white/25 pt-4">
                <p className="text-5xl font-black tracking-tight"><Count to={s.n} /></p>
                <p className="mt-2 text-lg font-semibold">{s.t}</p>
                <p className="mt-1 text-sm text-white/70">{s.d}</p>
              </Rise>
            ))}
          </div>
          <Rise delay={0.1}>
            <div className="mt-24 max-w-4xl border-t border-white/25 pt-8">
              <p className="text-sm font-medium uppercase tracking-[0.15em] text-white/70">The record, by year</p>
              <p className="mt-4 text-lg leading-relaxed text-white/80 md:text-xl">
                <b className="font-black text-white">214</b> events on the shared calendar in 2024, <b className="font-black text-white">204</b> in 2025 and <b className="font-black text-white">{(thisYear ?? 190).toLocaleString("en-US")}+</b> so far in 2026, with <b className="font-black text-white">{ownEvents}</b> of DEVSA&rsquo;s own since April 2024. The calendar grew from about ten tech groups to {groupCount}. <b className="font-black text-white">{discord.toLocaleString("en-US")}</b> on Discord, <b className="font-black text-white">{INSTAGRAM.toLocaleString("en-US")}</b> on Instagram, <b className="font-black text-white">{LINKEDIN.toLocaleString("en-US")}</b> on LinkedIn, <b className="font-semibold text-white">DEVSA TV</b> airing on TVSA Wednesdays at 11:30 AM and Thursdays at 7:30 PM, and <b className="font-semibold text-white">DEVSA FM</b> on YouTube.
              </p>
              <p className="mt-4 text-sm text-white/60">How we counted: Luma 2024&ndash;25, devsa.community 2026. Discord live; Instagram and LinkedIn as of Dec 9, 2026.</p>
            </div>
          </Rise>
        </div>
      </Bleed>

      {/* 5 · the four conferences as posters, each card its own loop, top to bottom */}
      <section className="py-20 md:py-28" data-bg-type="dark">
        <div className="page-shell">
          <Rise>
            <H2>Four Conferences, <Mute>One a Quarter</Mute>.</H2>
            <p className="mt-6 max-w-2xl text-lg text-white/75 md:text-xl">Every one so far filled Geekdom&rsquo;s 80 seats. <strong className="font-semibold text-white">Put your name on the next one.</strong></p>
          </Rise>
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONFERENCES.map((c, i) => (
              <Rise key={c.q} delay={i * 0.08}>
                <Link href={c.href} className="group relative block aspect-3/4 overflow-hidden rounded-2xl bg-black">
                  {c.video ? (
                    <InViewVideo src={c.video} poster={c.poster!} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  ) : (
                    <Image src={c.photo!} alt="" fill sizes="(min-width:1024px) 25vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  )}
                  <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.mark} alt="" className="h-7 w-auto self-start object-contain" />
                    <p className="text-sm font-medium" style={{ color: AMBER }}>{c.q} &middot; Geekdom, 80 seats</p>
                    <p className="leading-relaxed text-white/85">{c.d}</p>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-white">
                      See the conference <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Rise>
            ))}
          </div>

          {/* DreamTech after the four, in its own look: the DreamTech page's charcoal, DreamWeek San Antonio's compact
              2027 logo from their partner kit (untouched), its red, blue and gold bands. Context and a link, not a level. */}
          <Rise delay={0.05}>
            <Link href={DREAMTECH_PATH} className="group mt-4 block overflow-hidden rounded-2xl bg-[#14141e] text-white">
              <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:gap-8 md:p-8">
                <Image src="/dreamtech/dwsa27-15-connections-reverse.png" alt="DreamWeek San Antonio 2027, 15 years of connections" width={1200} height={542} className="h-14 w-auto flex-none self-start md:h-20 md:self-auto" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#fbb731]">Before the four &middot; Jan 19&ndash;29, 2027</p>
                  <p className="mt-2 text-2xl font-semibold tracking-[-0.02em] md:text-3xl">
                    DreamTech, <span className="font-serif font-normal text-[#c7ccdb]">DreamWeek San Antonio&rsquo;s tech category</span>.
                  </p>
                  <p className="mt-2 max-w-2xl leading-relaxed text-[#c7ccdb]">
                    The first DreamWeek San Antonio and DEVSA partnership: talks, workshops and demos from San Antonio&rsquo;s learners and builders, at Geekdom. Part of DreamWeek&rsquo;s program, not a DEVSA sponsorship package.
                  </p>
                </div>
                <span className="inline-flex flex-none items-center gap-1.5 self-start rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition-colors group-hover:bg-gray-100 md:self-auto">
                  See DreamTech
                  <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
              <div aria-hidden className="flex h-1.5">
                <i className="flex-1 bg-[#ee3e2e]" />
                <i className="flex-1 bg-[#0076c6]" />
                <i className="flex-1 bg-[#fbb731]" />
              </div>
            </Link>
          </Rise>
        </div>
      </section>

      {/* 6 · what a sponsor takes home, before the prices: evidence belongs ahead of the choice, and the recap is the
          first conference card's, just above. It sat after the levels' fine print until Dec 14, splitting the prices
          from "Attendee Lists: Never", the objection they raise. */}
      <section data-bg-type="dark">
        <div className="page-shell">
          <Rise>
            <SampleVideo />
          </Rise>
        </div>
      </section>

      {/* 7 · the levels: every name and price in a column, the chosen one opened over a photo */}
      <section id="levels" className="scroll-mt-20 py-20 md:py-28" data-bg-type="dark">
        <div className="page-shell">
          <Rise>
            <H2>Six Ways <Mute>to Sponsor 2027</Mute>.</H2>
            <p className="mt-6 max-w-2xl text-lg text-white/75 md:text-xl">Every sponsorship keeps the calendar, the directory and the rooms free for every builder and every tech group.</p>
          </Rise>
          <Levels />
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-white/60">
            Use your reserved seats at any of the year&rsquo;s conferences. Sponsors hold no more than 15 seats in any one room, so most of every room stays open to builders. Want to give less than $2,500? Any amount helps: <Link href="/buildingtogether#donate" className="font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">Donate</Link>.
          </p>
          <Rise delay={0.1}>
            <div className="mt-14 grid gap-4 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
              <p className="text-4xl font-semibold tracking-[-0.02em] md:text-5xl">Attendee Lists: <span className="font-serif font-normal" style={{ color: PINK }}>Never</span>.</p>
              <p className="max-w-2xl text-lg leading-relaxed text-white/75">No sponsorship includes attendee contact details. You meet builders face to face, and anyone who wants to hear from you signs up through your own link. <strong className="font-semibold text-white">That trust is what keeps the rooms full.</strong></p>
            </div>
          </Rise>
        </div>
      </section>

      {/* 8 · where the money goes, and the ask, over the closing room */}
      <Bleed
        src="/photos/community-close.webp"
        scrim="linear-gradient(0deg,#0a0a0a 0%,rgba(10,10,10,.82) 45%,rgba(10,10,10,.6) 100%),linear-gradient(180deg,#0a0a0a 0%,transparent 25%)"
      >
        <div className="page-shell grid gap-14 py-24 md:py-36 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <Rise>
              <H2>Where <Mute>the Money</Mute> Goes.</H2>
            </Rise>
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              <Rise delay={0.1}>
                <p className="text-xl font-semibold">A full-time director, and a team</p>
                <p className="mt-2 leading-relaxed text-white/75">The people behind DEVSA&rsquo;s channels: the calendar, Discord, DEVSA TV, DEVSA FM and the socials that speak to San Antonio&rsquo;s learners and builders.</p>
              </Rise>
              <Rise delay={0.18}>
                <p className="text-xl font-semibold">Bigger rooms for the conferences</p>
                <p className="mt-2 leading-relaxed text-white/75">The conferences have outgrown their room. Venues like Stable Hall make room for everyone who wants in.</p>
              </Rise>
            </div>
          </div>
          <Rise delay={0.15}>
            <div className="rounded-2xl border border-white/15 bg-black/55 p-8 backdrop-blur-md md:p-10">
              <p className="text-4xl font-semibold leading-tight tracking-[-0.02em]">Let&rsquo;s Build It <span className="font-serif font-normal text-white/80">Together</span>.</p>
              <p className="mt-6 text-xl font-semibold">Jesse Hernandez</p>
              <p className="text-white/70">Founder, DEVSA</p>
              {/* What happens after yes, so the last question is answered before it is asked (Dec 14). */}
              <ol className="mt-8 space-y-3 border-t border-white/15 pt-6 text-white/80">
                {[
                  "Name a level by email or the form.",
                  "DEVSA confirms what is open and sends the invoice.",
                  "We plan your sessions and videos with your team, and your credits go up.",
                ].map((t, n) => (
                  <li key={t} className="flex gap-3">
                    <span className="font-black tabular-nums" style={{ color: AMBER }}>{n + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
              {/* A mailto does nothing without a mail app set up, so the Get Involved form sits beside it. */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href={MAILTO} className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100">
                  <Mail className="h-4 w-4" /> {MAIL}
                </a>
                <Link href={FORM} className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5">
                  Use the form <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a href={PDF} download className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5">
                  <Download className="h-4 w-4" /> The PDF
                </a>
              </div>
              {/* The date line switches itself off on Feb 1, 2027 (San Antonio time); the line after it needs no date. The PDF
                  can't switch: re-render design/sponsor-packet with its own line changed that day. */}
              <p className="mt-8 font-semibold" style={{ color: AMBER }}>
                {commitByOpen ? "Commit by January 31, 2027 for a full year of recognition." : "Annual levels run twelve months from the day you commit."}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/65">Invoiced by DEVSA, a 501(c)(3) nonprofit. Written acknowledgment provided for your records. EIN 99-2066455.</p>
            </div>
          </Rise>
        </div>
      </Bleed>
    </main>
  )
}
