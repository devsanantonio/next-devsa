"use client"

import { ArrowUpRight, AtSign } from "lucide-react"
import { track } from "@vercel/analytics"
import { SOCIAL_CHANNELS } from "@/lib/channels"
import { Animated, CalendarSticker } from "@/components/follow/stickers"

const FROM = "home"

/**
 * Stay Connected: the homepage's "one channel" section (November 2026).
 *
 * The hero says "Thirty groups, one channel"; this is where that is shown. It is built from /follow's stickers
 * (components/follow/stickers.tsx) and reads the same channel list (lib/channels.tsx), so the two can't drift:
 * the calendar as the one white sticker, with the three ways to subscribe, then every channel as a black
 * sticker, DEVSA TV and DEVSA FM among them, which the old section left out, and the last one pointing to
 * /follow, the address to give anyone. Dark, because the stickers' white edges vanish on white.
 *
 * Before this it was three cards on white: a calendar button, an "add it to your calendar" row and five small
 * grey icon squares for the socials, which made the channels the least visible thing in the section claiming them.
 *
 * Its history: it was "Get Involved" until that name went to the partner form on /buildingtogether, and half a
 * donation pitch, which DEVSA's calendar money does not fund; the donation ask lives in one place. It moved here
 * from /buildingtogether in November 2026. No newsletter signup: sending is not set up yet (it needs an unsubscribe
 * flow and a postal address), and collecting addresses with nothing to send would be a promise DEVSA cannot keep.
 */
export function StayConnected() {
  const channels = [
    ...SOCIAL_CHANNELS.map(({ Icon, ...c }) => ({ ...c, icon: <Icon className="h-5 w-5" />, external: true })),
    // DEVSA's own two as their pixel sprites from the DEVSA FM scenes, not generic icons: the TV clapperboard,
    // arm open, and the FM radio with its notes rising (the animated one from /follow; a still under reduced
    // motion), cut for a row (public/follow/sprite-fm-row.webp: the notes climb a short way and fade). Sized to the
    // row's text, the bodies about as tall as the names (Jesse), not the 20px of the icons above them. Their
    // bottoms sit on the names' baseline (measured); FM's notes are free to rise into the row above.
    {
      name: "DEVSA TV",
      handle: "devsa.community/tv",
      href: "/tv",
      // eslint-disable-next-line @next/next/no-img-element
      icon: <img src="/follow/og-tv.png" alt="" className="absolute bottom-[4px] left-1/2 h-[1.6rem] w-auto max-w-none -translate-x-1/2" />,
      external: false,
    },
    {
      name: "DEVSA FM",
      handle: "devsa.community/fm",
      href: "/fm",
      icon: (
        <span className="absolute bottom-[4px] left-1/2 -translate-x-1/2">
          <Animated src="/follow/sprite-fm-row.webp" still="/follow/sprite-fm-row-still.webp" alt="" className="h-[1.85rem] w-auto max-w-none" />
        </span>
      ),
      external: false,
    },
    { name: "Every channel", handle: "devsa.community/follow", href: "/follow", icon: <AtSign className="h-5 w-5" />, external: false },
  ]

  return (
    <section id="stay-connected" className="flex w-full scroll-mt-16 flex-col justify-center bg-[#0a0a0a] py-16 sm:py-20 lg:min-h-[calc(100svh-48px)] lg:py-10" data-bg-type="dark">
      <div className="page-shell w-full">
        {/* grid-cols-1, not the implicit auto track: an auto track sizes to its widest unbreakable child and
            once stretched this section past a phone's width. */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16">
          <div>
            {/* What the section does: you leave with DEVSA in your calendar and your feeds. It was "Find Your People.
                Show Up.", which is Where to Be Next's job, two sections up. */}
            <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl">
              Take It <span className="font-serif font-normal text-white/55">With You</span>.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-[1.5] text-white/70 md:text-xl">
              People stay where they&apos;ve found their people, and a city keeps its builders when they can find each
              other. Add the calendar to yours, and follow DEVSA from Discord to Instagram.
            </p>
          </div>

          {/* The one card in the section: the calendar, because it is the thing to do first. */}
          <CalendarSticker from={FROM} />
        </div>

        {/* The channels, as a list: no boxes, no tilt (November 2026). It was nine sticker cards, which with the
            calendar made ten rounded boxes shouting at once; /follow keeps the stickers, where the channels are the
            whole page. Icon, name, the handle in teal mono, an arrow; thin rules between. */}
        <ul className="mt-12 grid grid-cols-1 gap-x-12 border-t border-white/10 sm:grid-cols-2 sm:border-t-0 lg:mt-12">
          {channels.map((c, i) => (
            <li key={c.name} className={`border-b border-white/10 ${i < 2 ? "sm:border-t" : ""}`}>
              <a
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                onClick={() => track("channel_click", { channel: c.name.toLowerCase(), from: FROM })}
                className="group flex items-center gap-4 py-3.5"
              >
                <span className="relative flex h-5 w-5 shrink-0 items-center justify-center text-white">{c.icon}</span>
                <span className="w-32 shrink-0 text-lg font-semibold tracking-[-0.01em] text-white underline-offset-4 group-hover:underline sm:w-36">
                  {c.name}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-[#00b2a9]">{c.handle}</span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-white/50 transition-colors group-hover:text-white" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
