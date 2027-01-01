"use client"

import { HeroBridge } from "@/components/hero-bridge"
import { StayConnected } from "@/components/partners/stay-connected"
import {
  ComingUp,
  HomeClose,
  LocalhostStrip,
  WaysIn,
} from "@/components/home/home-sections"
import { Rooms } from "@/components/home/rooms"

/**
 * The homepage, in the order of what DEVSA is and does (November 2026). /about writes the order out; this page
 * shows it:
 *
 *   1 the bridge: the hero, what's coming up on the calendar, and the rooms (meetups, pop-ups, DEVSA TV) with
 *     DEVSA's four conferences in the same section; then Stay Connected (the calendar to add, the channels to
 *     follow)
 *   4 the ways in, as a list, beside the directory as the network on white with its topic links
 *   5 localhost:210, one line
 *   and a short close
 *
 * No eyebrows and no pill switchers (Jesse, November 2026). Each section has its own shape: the posters, the
 * rooms and conferences, the stickers, the list. The photographs are spread through the page, each in one place.
 *
 * It used to tell the origin story twice (the About section and the close) and Building Together told it a
 * third time. Building Together's hero owns it now, and the homepage keeps the overview: the long "how DEVSA
 * works", the partner grid and the audience lanes went, the founder's quote and the recap video to /about.
 */
/** `groupCount` is how many groups the directory has, from app/page.tsx: 30 was written here while it grew to 32. */
export function HomePage({ groupCount }: { groupCount: number }) {
  return (
    <div className="w-full min-h-screen bg-white overflow-x-clip">
      <main className="relative w-full">
        <HeroBridge groupCount={groupCount} />
        <ComingUp />
        <Rooms groupCount={groupCount} />
        <StayConnected />
        <WaysIn />
        <LocalhostStrip />
        <HomeClose />
      </main>
    </div>
  )
}
