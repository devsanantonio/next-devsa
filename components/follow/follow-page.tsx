"use client"

import Link from "next/link"
import { Radio, Tv } from "lucide-react"
import { GITHUB, SOCIAL_CHANNELS } from "@/lib/channels"
import { Animated, CalendarSticker, StickerLink } from "@/components/follow/stickers"
import { countInWords } from "@/lib/count-words"
import { useGroupCount } from "@/lib/use-group-count"

/**
 * /follow: every way to follow DEVSA, at one address that can be said on air, put in a bio and printed as a QR
 * code (November 2026). "One channel" is the positioning (lib/brand-voice.ts); this is its parts.
 *
 * Not a list of rounded buttons. Each channel is drawn as a DEVSA sticker: black, a white die-cut edge, the
 * mark's teal/pink/orange bar across the top, a slight tilt that straightens on hover.
 *
 * The decoration is DEVSA's own pixel sprites from the DEVSA FM sessions (xs.mark, xs.clapper and xs.radio in
 * devsa-fm/scene/xmas-sprites.js): the logo and its alt, the DEVSA TV clapperboard clapping, and the DEVSA FM radio
 * with its notes rising, rendered from that code into public/follow/sprite-*.webp with a white die-cut edge so the
 * dark bodies read on black. (The alt logo's file is kept for later; nothing shows it now.) With them, the Hello Builder and I >_ SATX stickers and the PySA mascot from the
 * social graphics. The clapper and the radio peek over their own cards on phones and stand down the sides on wide
 * screens. Animated ones are WebPs with a still served under prefers-reduced-motion. Re-render the sprites from
 * the FM file if the scenes' sprites change, so the two never disagree.
 *
 * The homepage's "Follow DEVSA" link still lands on Stay Connected, one scroll down; this page is for everywhere
 * off the site. Both read the same list (lib/channels.tsx).
 */

const FROM = "follow"

/** A sticker that peeks over a card's corner: decoration only. */
function Peek({ src, className }: { src: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden loading="lazy" className={`pointer-events-none absolute z-10 drop-shadow-[0_6px_10px_rgba(0,0,0,.5)] ${className}`} />
  )
}

const TILTS = [-1.4, 1, -0.7, 1.3, -1.1, 0.8, -0.5, 1.2]

/** The stickers down both sides on wide screens: decoration, never over the column. */
function SideStickers() {
  const s = "pointer-events-none absolute hidden drop-shadow-[0_8px_14px_rgba(0,0,0,.55)] lg:block"
  return (
    <div aria-hidden>
      {/* eslint-disable @next/next/no-img-element */}
      <Animated src="/follow/sprite-tv.webp" still="/follow/sprite-tv-still.webp" alt="" className={`${s} left-[8%] top-44 w-40 -rotate-6`} />
      <img src="/sponsor/sticker-hello.webp" alt="" loading="lazy" className={`${s} left-[5%] top-[36%] w-48 rotate-[5deg]`} />
      <img src="/pysa/mascot-sticker.webp" alt="" loading="lazy" className={`${s} left-[9%] top-[66%] w-28 -rotate-3`} />
      <Animated src="/follow/sprite-fm.webp" still="/follow/sprite-fm-still.webp" alt="" className={`${s} right-[8%] top-36 w-36 rotate-[5deg]`} />
      <img src="/sponsor/sticker-love.webp" alt="" loading="lazy" className={`${s} right-[6%] top-[50%] w-44 -rotate-[5deg]`} />
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  )
}

/** `groupCount` is the directory's, read on the server, so the HTML has it too; the hook keeps it live after that. */
export function FollowPage({ groupCount: counted }: { groupCount: number }) {
  const groupCount = useGroupCount(counted)
  return (
    <main className="relative overflow-hidden bg-[#0a0a0a] text-white" data-bg-type="dark">
      <SideStickers />

      <div className="relative mx-auto max-w-md px-5 pb-24 pt-24 md:pt-32">
        {/* The DEVSA logo, in DEVSA FM's pixels. */}
        <div className="flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/follow/sprite-mark.webp" alt="DEVSA" className="w-44 -rotate-3 drop-shadow-[0_10px_18px_rgba(0,0,0,.6)]" />
        </div>

        <h1 className="mt-10 text-center font-sans text-5xl font-semibold leading-[0.95] tracking-[-0.03em] text-balance">
          One channel.{" "}
          <span className="block font-serif font-normal text-white/60">Every place to find it.</span>
        </h1>
        <p className="mt-6 text-center text-lg leading-relaxed text-white/70">
          The calendar, the directory, DEVSA TV, DEVSA FM and the Discord: {countInWords(groupCount).toLowerCase()}{" "}
          groups of San Antonio&apos;s learners and builders, followed in one place.
        </p>

        {/* The calendar first: the white sticker, because it is what's on. */}
        <div className="relative mt-12">
          <Peek src="/sponsor/sticker-love.webp" className="-right-4 -top-10 w-28 rotate-[9deg] lg:hidden" />
          <CalendarSticker from={FROM} />
        </div>

        {/* The socials, each a sticker. */}
        <ul className="mt-10 grid gap-6">
          {SOCIAL_CHANNELS.map(({ Icon, ...c }, i) => (
            <StickerLink
              from={FROM}
              key={c.name}
              href={c.href}
              name={c.name}
              handle={c.handle}
              note={c.note}
              icon={<Icon className="h-6 w-6" />}
              tilt={TILTS[i % TILTS.length]}
              external
            />
          ))}
        </ul>

        {/* DEVSA's own shows. */}
        <ul className="mt-6 grid gap-6">
          <StickerLink
              from={FROM}
            href="/tv"
            name="DEVSA TV"
            handle="devsa.community/tv"
            note="Twice a week on TVSA, San Antonio's public access channel"
            icon={<Tv className="h-6 w-6" />}
            tilt={-0.9}
            external={false}
            peek={
              <span aria-hidden className="pointer-events-none absolute -right-3 -top-12 z-10 w-16 rotate-[8deg] drop-shadow-[0_6px_10px_rgba(0,0,0,.5)] lg:hidden">
                <Animated src="/follow/sprite-tv.webp" still="/follow/sprite-tv-still.webp" alt="" className="w-full" />
              </span>
            }
          />
          <StickerLink
              from={FROM}
            href="/fm"
            name="DEVSA FM"
            handle="devsa.community/fm"
            note="Music over an animated San Antonio, on YouTube"
            icon={<Radio className="h-6 w-6" />}
            tilt={1.1}
            external={false}
            peek={
              <span aria-hidden className="pointer-events-none absolute -right-2 -top-24 z-10 w-20 -rotate-[6deg] drop-shadow-[0_6px_10px_rgba(0,0,0,.5)] lg:hidden">
                <Animated src="/follow/sprite-fm.webp" still="/follow/sprite-fm-still.webp" alt="" className="w-full" />
              </span>
            }
          />
          <StickerLink
              from={FROM}
            href={GITHUB.href}
            name="Build with DEVSA"
            handle={`github.com/${GITHUB.handle}`}
            note="The site, the calendar API and DEVSA FM's scenes, open source"
            icon={<GITHUB.Icon className="h-6 w-6" />}
            tilt={-1.2}
            external
          />
        </ul>

        {/* The sign-off: the prompt, blinking, and the address to say out loud. */}
        <div className="mt-20 flex flex-col items-center text-center">
          <Animated src="/follow/prompt.webp" still="/follow/prompt-still.webp" alt="" className="w-24 rotate-3" />
          <p className="mt-5 font-mono text-lg text-white">
            devsa.community<span className="text-[#ef426f]">/follow</span>
          </p>
          <Link href="/" className="mt-3 text-sm font-semibold text-white/70 underline decoration-white/30 underline-offset-4 hover:text-white">
            The whole site
          </Link>
        </div>
      </div>
    </main>
  )
}
