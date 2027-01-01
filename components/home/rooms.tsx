"use client"

import { countInWords } from "@/lib/count-words"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { conferences, type Conference } from "@/data/conferences"
import { ConferenceMark } from "@/components/events/conference-mark"
import { getInvolvedHref } from "@/lib/get-involved"

/**
 * From the Room to the City (rebuilt November 2026): who DEVSA serves and how, people first.
 *
 *   the title, with the hook under it (not beside it)
 *   a mosaic of three rooms, the photographs large: Events (the groups', on the calendar), the big frame, with Pop-ups and DEVSA TV stacked
 *     beside it. Each whole photograph is the link, its name set large on it with one line under it.
 *     DEVSA TV (community spotlights and featured tech talks, per its run of show; not a feed of every talk) is the one thing that moves: the silent walk-through of the TVSA studio, from the first session.
 *   the conferences as a slim rail under it, the four marks, ending on one
 *     "Sponsor the 2027 conferences" link (id="conferences", so links to the old section still land)
 *
 * Eight things to click, down from about thirteen: "How DEVSA works", "About DEVSA" and Donate went (the navbar
 * and footer carry them). No sprites here (Jesse took them off this section), no tabs, no eyebrows.
 * DEVSA FM is not a room: it is content for YouTube, and sits with the channels below.
 *
 * One screen from lg: the mosaic takes the height the heading and the rail leave. Photographs are black and
 * white; each lives in one place on the page, with an alt text already confirmed on the site.
 */

const ORDER = ["more-human-than-human", "the-model", "access-granted", "pysanantonio"]

/** A silent loop that plays only on screen, and not under reduced motion (the poster stays). */
function Loop({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <video ref={ref} muted loop playsInline preload="metadata" poster={poster} aria-hidden className="absolute inset-0 h-full w-full object-cover grayscale">
      <source src={src} type="video/mp4" />
    </video>
  )
}

/**
 * A room on its photograph: the name set large in white at the bottom, as Vercel sets a brand on its stories,
 * with a short rule in one of the mark's colours above it and the line under it. It replaced a white ">_" sticker
 * label in the top corner, which read as a terminal gimmick (Jesse, November 2026).
 */
function Tile({
  href,
  name,
  line,
  color,
  children,
  className,
}: {
  href: string
  name: string
  line: string
  color: string
  children: React.ReactNode
  className: string
}) {
  return (
    <Link
      href={href}
      className={`group relative block overflow-hidden rounded-2xl bg-gray-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00b2a9] ${className}`}
    >
      {children}
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5 md:p-6">
        <span className="max-w-md">
          <span aria-hidden className="block h-1 w-10 rounded-full" style={{ background: color }} />
          <span className="mt-3 block text-2xl font-semibold tracking-[-0.02em] text-white md:text-3xl">{name}</span>
          <span className="mt-1.5 block text-sm leading-snug text-white/80 md:text-base">{line}</span>
        </span>
        <ArrowUpRight className="h-6 w-6 shrink-0 text-white transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  )
}

/**
 * A name set as its logo, inline in a sentence, at the height of the text: the original DEVSA logo and the DEVSA TV
 * mark (vectors from public/branding/, dark bodies, drawn to read on white; nothing inverted), beside TVSA's own
 * logo. They replaced the pixel sprites, which read as drawings beside TVSA's real mark and went soft at this size.
 * The DEVSA TV mark is drawn open (its arm raised, Jesse), so it is set taller by the arm and its body lands at the
 * DEVSA logo's height. TVSA's logo is letters, so it matches the capitals (0.72em) and sits on the baseline.
 */
function Mark({ src, alt, w, h, letters = false, open = false }: { src: string; alt: string; w: number; h: number; letters?: boolean; open?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={w}
      height={h}
      className={`mx-0.5 inline-block w-auto ${letters ? "h-[0.72em] align-baseline" : open ? "h-[1.42em] -translate-y-[0.22em] align-middle" : "h-[0.95em] -translate-y-[0.04em] align-middle"}`}
    />
  )
}

export function Rooms({ groupCount }: { groupCount: number }) {
  const groups = `${countInWords(groupCount)} groups`
  // The calendar's record ("600+" events since 2024), live from /api/stats, as the proof that the groups' rooms
  // are full: what makes "DEVSA makes them easier to run" earned. Until it arrives the line reads without it.
  const [record, setRecord] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && d?.eventsSince2024 && setRecord(d.eventsSince2024))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  const list = ORDER.map((k) => conferences.find((c) => c.key === k)).filter((c): c is Conference => !!c)

  return (
    // One screen from lg, like the sections around it: at least the window below the navbar, content centred.
    <section id="about-devsa" className="flex flex-col justify-center bg-white py-12 lg:min-h-[calc(100svh-48px)] lg:py-8" data-bg-type="light">
      <div className="page-shell w-full">
        <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-gray-900 md:text-5xl lg:text-6xl">
          From the Room <span className="font-serif font-normal text-gray-500">to the City</span>.
        </h2>
        {/* The names as their logos (Jesse, November 2026): the original DEVSA logo, the DEVSA TV mark, and TVSA's
            own logo, which TVSA approved for use.
            Each keeps its name as alt text, so the sentence reads whole to a screen reader. */}
        <p className="mt-4 max-w-4xl text-pretty text-lg leading-relaxed text-gray-600 md:text-xl">
          The groups run their rooms. <Mark src="/branding/devsa-logo.svg" alt="DEVSA" w={736} h={552} /> makes them
          easier to run and runs the conferences, while{" "}
          <Mark src="/branding/devsa-tv/devsa-tv-mark-open.svg" alt="DEVSA TV" w={764} h={823} open /> brings community
          spotlights and tech talks to <Mark src="/tv/tvsa.png" alt="TVSA" w={858} h={292} letters />, for the whole city
          to watch.
        </p>

        {/* The rooms, the people large. */}
        <div className="mt-6 grid gap-3 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] md:grid-rows-2 lg:h-[clamp(360px,calc(100svh-430px),620px)]">
          <Tile
            href="/events"
            name="Events"
            color="#00b2a9"
            line={record ? `${groups}, ${record} events since 2024, every one on one calendar.` : `${groups} run their own rooms, every one on one calendar.`}
            className="aspect-4/3 md:row-span-2 md:aspect-auto"
          >
            <Image
              src="/photos/community-close.webp"
              alt="The San Antonio tech community gathered at a DevSA event"
              fill
              sizes="(max-width: 768px) 100vw, 60vw"
              className="object-cover grayscale"
            />
          </Tile>
          <Tile
            href="/buildingtogether#partner"
            name="Pop-ups"
            color="#ef426f"
            line="Partners bring the tools; DEVSA brings the builders."
            className="aspect-16/10 md:aspect-auto"
          >
            <Image
              src="/photos/lane-shebuilds.webp"
              alt="A builder laughing mid-conversation beside an open laptop at SheBuilds"
              fill
              sizes="(max-width: 768px) 100vw, 38vw"
              className="object-cover grayscale"
            />
          </Tile>
          <Tile
            href="/tv"
            name="DEVSA TV"
            color="#ff8200"
            line="Community spotlights and tech talks, twice a week on TVSA, San Antonio's public access channel."
            className="aspect-16/10 md:aspect-auto"
          >
            {/* The first 8.5 seconds of the studio walk-through, looped (Jesse); /tv plays the whole clip. */}
            <Loop src="/tv/first-session/studio-walk-short.mp4" poster="/tv/first-session/studio-walk-poster.webp" />
          </Tile>
        </div>

        {/* The conferences, as a rail: their marks and months, then the one ask. */}
        <div id="conferences" className="mt-3 scroll-mt-20 rounded-2xl bg-[#0a0a0a] px-5 py-4 md:px-6" data-bg-type="dark">
          {/* Spread with equal gaps between them (justify-between), not equal columns: the marks differ in width,
              so columns left 52 to 125px between neighbours.
              The four marks and one ask, nothing else: a label or the DEVSA mark at the start made the rail busy
              (Jesse). The hook says DEVSA runs the conferences, and the ask names them. No dates; each
              conference's page has its own. */}
          {/* On phones a plain stacked list, divided; the four marks wrapped into an uneven block before. */}
          <ul className="flex flex-col divide-y divide-white/10 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:divide-y-0">
            {list.map((c) => (
              <li key={c.key} className="py-3 lg:py-0">
                <Link href={c.href ?? "/events"} className="block w-fit rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00b2a9]">
                  <ConferenceMark conference={c} size="card" />
                </Link>
              </li>
            ))}
            <li className="pt-4 lg:pt-0">
              {/* "2027" carries the dates the marks no longer show; two short lines keep it narrow beside them. */}
              <Link
                href={getInvolvedHref("partner", "conference")}
                className="group inline-flex items-center gap-2 text-sm font-semibold leading-snug text-white"
              >
                <span className="underline decoration-white/30 underline-offset-4 group-hover:decoration-white">
                  Sponsor the
                  <br />
                  2027 conferences
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
