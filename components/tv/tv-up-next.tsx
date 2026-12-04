"use client"

import { ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

/**
 * /tv's close (2026-12-03; tried at /tv/preview first), after the television hero (components/tv/tv-crt-hero.tsx):
 * the show's end card. The same set as the hero, a screen in the dark bezel with the CRT's scanlines and
 * vignette and a lower third, but the picture is a
 * room at an event instead of the studio: the page goes from watching the show to being in the room, which is
 * what DEVSA TV is for.
 *
 *   lower third   "Come to the next one.", the line about the calendar and the way onto the show, then two
 *                 buttons: the community calendar, and Give a talk (/give-a-talk; it was a strip along the bottom)
 *
 * No tricolor tab, no "Up next" tag and no calendar sticker (Jesse, 2026-12-03): the picture and the words carry it.
 *
 * The photograph is public/photos/events-hero.webp (the /events hero): people facing a talk at an event. Its alt
 * text says only what's plainly in the frame and names no one. On a phone the screen is a short picture and the
 * words, the calendar and the bar sit under it, as in the hero.
 */
export function TvUpNext() {
  return (
    <section className="bg-[#0e0e0e]" data-bg-type="dark">
      <div className="px-3 pb-3 md:px-5 md:pb-5">
        <div className="relative overflow-hidden rounded-[22px] md:rounded-[32px] md:bg-black">
          {/* The picture: a room at an event, through the same glass as the hero. */}
          <div className="relative aspect-[16/9] overflow-hidden rounded-[22px] bg-black md:absolute md:inset-0 md:aspect-auto md:rounded-none">
            <Image
              src="/photos/events-hero.webp"
              alt="People at a San Antonio tech event, seated facing a talk"
              fill
              sizes="100vw"
              className="object-cover object-center saturate-[.85]"
            />
            {/* Dark where the words sit (left and bottom), light enough elsewhere that the room reads. */}
            <div aria-hidden className="absolute inset-0 bg-black/35 md:bg-linear-to-r md:from-black/75 md:via-black/30 md:to-black/5" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 hidden h-2/3 bg-linear-to-t from-black/80 to-transparent md:block" />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ backgroundImage: "repeating-linear-gradient(to bottom, rgba(0,0,0,.22) 0 1px, transparent 1px 3px)" }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)", boxShadow: "inset 0 0 120px rgba(0,0,0,.55)" }}
            />
          </div>

          {/* The words and the calendar, over the picture from md. */}
          <div className="relative px-3 pt-6 md:px-10 md:pb-10 md:pt-40 xl:pt-56">
            <div>
              <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-6xl xl:text-7xl">
                Come to <span className="font-serif font-normal text-white/70">the next one</span>.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
                Every group you see on DEVSA TV runs its own events, and they&apos;re all on one community calendar.
                Pick one and come say hi. Want to be on DEVSA TV? Start by giving a talk.
              </p>
              {/* Two actions: the calendar first, then the way onto the show (it was a strip along the bottom). */}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/events"
                  className="group inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
                >
                  Community calendar
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="/give-a-talk"
                  className="group inline-flex items-center gap-2 rounded-lg border border-white/30 bg-black/30 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/60 hover:bg-black/50"
                >
                  Give a talk
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
