"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { DREAMTECH_PATH } from "@/data/dreamtech/2027"
import { DREAMTECH_COUNT, DREAMTECH_OVER } from "@/lib/dreamtech-event"

/**
 * DreamTech's banner in the community calendar: under the search box, above the first date, so it reads as part of the
 * calendar (app/events/page.tsx passes it as CommunityEventsSection's inList). It carried the call for talks until that
 * closed; now it is the way to the schedule, in the same small strip: a tall poster-style banner was tried and was too
 * big for the calendar (Jesse, 2026-12-30).
 *
 * It takes itself down when the last session ends. The page may be served from an older build, so the clock is read in
 * the browser, after load.
 */
export function FeaturedDreamtech() {
  const [over, setOver] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is only known in the browser
  useEffect(() => setOver(new Date() > DREAMTECH_OVER), [])
  if (over) return null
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
          <span className="font-semibold text-white">DreamTech at DreamWeek San Antonio</span>, powered by DEVSA. {DREAMTECH_COUNT} free
          talks, workshops and build nights downtown, <span className="whitespace-nowrap">January 16–29.</span>
        </p>
        <span className="inline-flex flex-none items-center gap-1.5 self-start rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition-colors group-hover:bg-gray-100 sm:self-auto">
          See the schedule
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
