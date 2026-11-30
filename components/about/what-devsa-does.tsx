import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Bar } from "@/components/follow/stickers"

/**
 * What DEVSA does: the one reason, as /follow's white sticker (November 2026).
 *
 * It went through five numbered rows, then the white card beside three black "terminal" cards for the things that
 * serve it, then one large statement. The statement nearly repeated the hero, which already lists the calendar, the
 * directory, DEVSA TV, DEVSA FM and the conferences; the black cards were the part Jesse didn't like. What is left
 * is the part only this section says: the reason, as the card, with the title and one line beside it.
 *
 * The reason is the people, not the groups: the city never lacked builders, it lacked anything connecting them,
 * and the groups are how DEVSA reaches them. The whole card links to the calendar.
 */
export function WhatDevsaDoes() {
  return (
    <section id="what-devsa-does" className="w-full scroll-mt-20 bg-[#0a0a0a]" data-bg-type="dark">
      <div className="page-shell grid grid-cols-1 items-center gap-10 py-20 md:py-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl">
            What DEVSA <span className="font-serif font-normal text-white/55">Does.</span>
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/70">
            One reason it exists. Everything else on this page serves it.
          </p>
        </div>

        <Link
          href="/events"
          className="group block -rotate-1 rounded-2xl border-[3px] border-white bg-white text-[#0a0a0a] shadow-[0_14px_30px_rgba(0,0,0,.5)] transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 motion-reduce:rotate-0"
        >
          <Bar />
          <span className="flex items-start justify-between gap-4 px-6 pb-6 pt-5 md:px-8 md:pb-8">
            <span>
              <span className="block text-3xl font-semibold leading-tight tracking-[-0.02em] md:text-4xl">
                Connect San Antonio&apos;s learners and builders.
              </span>
              <span className="mt-3 block text-base leading-relaxed text-gray-600 md:text-lg">
                Through the groups they already run: one shared calendar and one public directory for every group and
                student org, so the rooms are easy to find.
              </span>
            </span>
            <ArrowUpRight className="mt-1 h-6 w-6 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>
    </section>
  )
}
