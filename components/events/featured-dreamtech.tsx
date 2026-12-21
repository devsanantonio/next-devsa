"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { DREAMTECH_CLOSES_SHORT, DREAMTECH_PATH, dreamtechCallOpen } from "@/data/dreamtech/2027"

/**
 * DreamTech's open call as a strip in the community calendar itself (2026-12-07): under the search box, above the
 * first date, so it reads as part of the calendar rather than a promo in the band (app/events/page.tsx passes it as
 * CommunityEventsSection's inList). The DreamTech page's charcoal, DreamWeek San Antonio's compact 2027 logo (untouched), and
 * the hero's three bands in DreamWeek San Antonio's red, blue and gold along its foot. It points to /events/dreamtech.
 *
 * It takes itself down when the call closes. The calendar page may be served from a build made before the deadline,
 * so the check runs in the browser, after load: the strip simply disappears once the date has passed. (Take it out of
 * app/events/page.tsx after the call closes to drop that last flash. The date comes from data/dreamtech/2027.ts: it
 * was typed here once, and stayed on "December 20" when the call was extended a day.)
 */

export function FeaturedDreamtech() {
  const [open, setOpen] = useState(true)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is only known in the browser; the server's copy may predate the deadline
  useEffect(() => setOpen(dreamtechCallOpen()), [])
  if (!open) return null
  return (
    <Link
      href={DREAMTECH_PATH}
      className="group block overflow-hidden rounded-xl bg-[#14141e] text-white transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
      data-bg-type="dark"
    >
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
        {/* DreamWeek San Antonio's compact 2027 logo, from their partner kit, untouched */}
        <Image
          src="/dreamtech/dwsa27-15-connections-reverse.png"
          alt="DreamWeek San Antonio 2027, 15 years of connections"
          width={1200}
          height={542}
          className="h-12 w-auto flex-none self-start sm:h-14 sm:self-auto"
        />
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-[#c7ccdb] sm:text-[15px]">
          <span className="font-semibold text-white">Give a talk or host an event at DreamTech</span>, DreamWeek San
          Antonio&apos;s tech category, <span className="whitespace-nowrap">January 19–29</span> downtown. Apply by <span className="whitespace-nowrap">{DREAMTECH_CLOSES_SHORT}.</span>
        </p>
        <span className="inline-flex flex-none items-center gap-1.5 self-start rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition-colors group-hover:bg-gray-100 sm:self-auto">
          See the call
          <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
      <div aria-hidden className="flex h-1.5">
        <i className="flex-1 bg-[#ee3e2e]" />
        <i className="flex-1 bg-[#0076c6]" />
        <i className="flex-1 bg-[#fbb731]" />
      </div>
    </Link>
  )
}
