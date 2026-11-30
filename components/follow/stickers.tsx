"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { track } from "@vercel/analytics"
import { SUBSCRIBE, codeTheLink } from "@/lib/channels"

/**
 * DEVSA's channel stickers, shared by /follow and the homepage's Stay Connected (November 2026), so the two draw
 * the same thing. Black with a white die-cut edge, the mark's teal/pink/orange bar across the top, a slight tilt
 * that straightens on hover: the house sticker style of design/stickers/stickers.html. They need a dark ground;
 * the white edge vanishes on white.
 */

/** An animated sticker, with its still frame for anyone who has asked for less motion. */
export function Animated({ src, still, alt, className }: { src: string; still: string; alt: string; className?: string }) {
  return (
    <picture>
      <source srcSet={still} media="(prefers-reduced-motion: reduce)" />
      <img src={src} alt={alt} className={className} />
    </picture>
  )
}

/** The bar across the top of every DEVSA sticker: the mark's three colours. */
export function Bar() {
  return (
    <span aria-hidden className="block px-3 pt-3">
      <span className="flex h-2.5 gap-1">
        <span className="flex-1 rounded-full bg-[#00b2a9]" />
        <span className="flex-1 rounded-full bg-[#ef426f]" />
        <span className="flex-1 rounded-full bg-[#ff8200]" />
      </span>
    </span>
  )
}

export function StickerLink({
  href,
  name,
  handle,
  note,
  icon,
  tilt,
  external,
  peek,
  from,
  compact = false,
}: {
  href: string
  name: string
  /** The address, in teal mono. Optional: /about's cards leave it out, where it only repeated the title. */
  handle?: string
  note?: string
  icon: React.ReactNode
  tilt: number
  external: boolean
  peek?: React.ReactNode
  from: string
  compact?: boolean
}) {
  return (
    <li className="relative">
      {peek}
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={() => track("channel_click", { channel: name.toLowerCase(), from })}
        style={{ ["--tilt" as string]: `${tilt}deg` }}
        className="group block h-full rotate-(--tilt) rounded-2xl border-[3px] border-white bg-[#0a0a0a] shadow-[0_8px_0_rgba(255,255,255,.06),0_14px_30px_rgba(0,0,0,.5)] transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 focus-visible:rotate-0 motion-reduce:rotate-0"
      >
        <Bar />
        <span className={`flex items-center ${compact ? "gap-3 px-3 pb-3 pt-2.5" : "gap-4 px-4 pb-4 pt-3"}`}>
          <span
            className={`flex shrink-0 items-center justify-center rounded-xl bg-white text-[#0a0a0a] ${compact ? "h-10 w-10" : "h-12 w-12"}`}
          >
            {icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block font-semibold tracking-[-0.01em] text-white ${compact ? "text-base" : "text-xl"}`}>{name}</span>
            {handle && <span className={`block truncate font-mono text-[#00b2a9] ${compact ? "text-[12px]" : "text-[13px]"}`}>{handle}</span>}
            {note && !compact && <span className="mt-1 block text-sm leading-snug text-white/70">{note}</span>}
          </span>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-white/60 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
        </span>
      </a>
    </li>
  )
}

/** The calendar, as the one white sticker: it is what's on. With the three ways to subscribe. */
export function CalendarSticker({ from, line = "Every group's meetups, workshops and conferences" }: { from: string; line?: string }) {
  return (
    <div className="-rotate-1 rounded-2xl border-[3px] border-white bg-white text-[#0a0a0a] shadow-[0_14px_30px_rgba(0,0,0,.5)] motion-reduce:rotate-0">
      <Bar />
      <div className="px-5 pb-5 pt-4">
        <Link
          href="/events"
          onClick={() => track("channel_click", { channel: "calendar", from })}
          className="group flex items-center justify-between gap-4"
        >
          <span>
            <span className="block text-2xl font-semibold tracking-[-0.02em]">Community Calendar</span>
            <span className="mt-1 block text-sm text-gray-600">{line}</span>
          </span>
          <ArrowUpRight className="h-6 w-6 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
        <p className="mt-4 border-t border-gray-200 pt-4 text-sm font-medium text-gray-700">Add it to your calendar</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {SUBSCRIBE.map(({ Icon, ...s }) => (
            <a
              key={s.key}
              href={s.href}
              target={s.key === "webcal" ? undefined : "_blank"}
              rel="noopener noreferrer"
              onClick={(e) => codeTheLink(e, s.key, from)}
              aria-label={`Subscribe in ${s.label} Calendar`}
              className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-[#0a0a0a] px-2 py-2 text-sm font-semibold transition-colors hover:bg-[#0a0a0a] hover:text-white"
            >
              <Icon className="h-4 w-4" />
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
