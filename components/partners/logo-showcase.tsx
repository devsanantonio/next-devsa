"use client"

import type { TopicFilter } from "@/lib/community-topics"
import { useState, useMemo } from "react"
import { logoOnLight, logoSrcOnLight } from "@/lib/logo-invert"
import Image from "next/image"
import Link from "next/link"
import { MobileLogoTile } from "@/components/partners/mobile-logo-tile"

type LogoType = "community" | "partner"

export interface LogoItem {
  id: string
  name: string
  logo: string
  type: LogoType
}



/**
 * The logo slot is 48x96px, so a mark is bounded by height and a wordmark by
 * width — each gets the axis it needs.
 *
 * Those two numbers are a taste call, arrived at by rendering the real wall at
 * 100/90/82/75% of the tile's content box. Full-bleed read heavy once the logo
 * files were cropped; below about 80% UTSA's tagline stops resolving, since it
 * is 5.8:1 and bounded by width. 96x48 is a shade over 80% on both axes.
 *
 * This replaced a hand-kept WIDE_LOGO_IDS list that handed nine ids a 128px
 * slot and everything else a 56px square. Two things were wrong with it. 128px
 * is wider than a tile's content box at the lg two-column breakpoint (~115px),
 * so the widest wordmarks overflowed their own padding. And the list was drawn
 * up by measuring the ink bounds of the logo *files*, so a wordmark that
 * shipped inside a square canvas of transparent padding measured as a square
 * and got the square slot: 434 MEDIA, Geeks && {...}, DEF CON, AWS, SAHA and
 * Greater Gaming Society were all sorted wrong that way, and only showed it
 * once those files were re-cropped to their ink.
 *
 * Going full-width costs the widest marks about 10% of their former width at
 * lg and nothing at any other breakpoint. What it buys is that there is no
 * longer a list to keep in step with the artwork — re-crop a logo, or add one,
 * and it sizes itself.
 *
 * The 96px cap binds only on marks wider than 2:1; everything squarer is
 * bounded by the 48px height and does not notice it. Past about 6:1 it stops
 * being a cap and starts being a starvation: the mark is already limited by
 * width, and holding it 72px short of the room its own tile has buys nothing.
 * Those ids are listed below and get the whole tile.
 *
 * This is a list again, which the paragraph above was pleased to be rid of —
 * but not the same kind. The old one guessed which marks were wordmarks by
 * measuring files that turned out to be mostly padding, so it was wrong from
 * the day it was written. An entry here records an intrinsic ratio taken from
 * the artwork itself, which only changes if the partner redraws their logo.
 */
const EXTREME_WORDMARK_IDS = [
  // viewBox 178.83 x 17.75 — 10.1:1, nearly twice as wide as UTSA, the next
  // widest thing on either wall.
  "learnopentech",
]

function isExtremeWordmark(logo: LogoItem) {
  return EXTREME_WORDMARK_IDS.includes(logo.id)
}



// Four rows of three before "See all"; sm shows four across, so it rounds to
// the same number of rows there.
const COLLAPSED = 12

/**
 * Mobile — one kind of entry (groups, or partners) as a grid of logos, with
 * "See all" past four rows.
 *
 * This replaced three auto-scrolling marquee rows that mixed groups and
 * partners: they showed scale, but the copy says "Open any logo", and a moving
 * target is hard to tap. Three across on a phone (not four, where a 10:1
 * wordmark like learnOPENtech shrinks to a sliver), four from sm.
 */
function MobileGroup({ label, items }: { label: string; items: LogoItem[] }) {
  const [open, setOpen] = useState(false)
  if (items.length === 0) return null
  const shown = open ? items : items.slice(0, COLLAPSED)
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-gray-900">
          {label} <span className="font-normal text-gray-500">· {items.length}</span>
        </p>
        {items.length > COLLAPSED && (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className="text-sm font-medium text-gray-700 underline decoration-gray-300 underline-offset-4"
          >
            {open ? "Show less" : "See all"}
          </button>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {shown.map((logo) => (
          <MobileLogoTile key={`${logo.type}-${logo.id}`} logo={logo} />
        ))}
      </div>
    </div>
  )
}

/**
 * The wall takes its logos as a prop now, server-rendered.
 *
 * It used to fetch /api/communities and /api/partners in an effect. That kept
 * the data live, which was the point — a deleted record vanished from the wall
 * — but it meant this page server-rendered *none* of the links to the detail
 * pages it exists to send people to. Every `/buildingtogether/<id>` href
 * appeared only after hydration.
 *
 * The footer had been quietly compensating, listing ten community names, and
 * when that list was cut back to a single link the gap became visible: the one
 * page whose job is the directory was publishing a directory with no links in
 * its HTML.
 *
 * Reading it in the page (a server component) keeps the data exactly as live —
 * nothing is cached between requests — and puts every href in the markup. See
 * lib/communities.ts and lib/partners.ts, which read the same collections the
 * routes do.
 *
 */
/**
 * Every Group, in One Place (rebuilt November 2026): one screen from lg, like the homepage's sections. Words on the
 * left (the title, one line, the topic links); on the right the groups and student orgs as a 5-wide grid whose
 * rows take the window's height, so thirty marks fit a 13" MacBook Air and grow on a large monitor. No names
 * under the marks: each is its tooltip, its alt text and its page. Phones keep the grouped grid with See all.
 */
export function LogoShowcase({ logos, topics = [] }: { logos: LogoItem[]; topics?: TopicFilter[] }) {
  const communities = useMemo(() => logos.filter((l) => l.type === "community"), [logos])
  const rows = Math.ceil(communities.length / 5)

  return (
    <section
      id="groups"
      className="flex w-full scroll-mt-20 flex-col justify-center bg-white py-16 sm:py-20 lg:min-h-[calc(100svh-48px)] lg:py-10"
      data-bg-type="light"
    >
      <div className="page-shell grid w-full gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14">
        <div>
          <h2 className="text-balance font-sans text-gray-900 leading-[0.95] text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[-0.03em]">
            Every Group, <span className="text-gray-600 font-serif font-normal">in One Place</span>.
          </h2>
          <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-gray-600 md:text-xl">
            Every community group and student org on the calendar. Open any one for what they do and when they meet.
          </p>
          {/* Straight to a topic's page (/buildingtogether/topics/<slug>), for the reader who knows what they want to
              learn and not who runs it. Real pages, so the links count for search. */}
          {topics.length > 0 && (
            <p className="mt-6 max-w-md text-sm leading-7 text-gray-600 md:text-base md:leading-8">
              <span className="mr-1">Find a group:</span>{" "}
              {topics.map((t, i) => (
                <span key={t.slug}>
                  <span className="whitespace-nowrap">
                    <Link
                      href={`/buildingtogether/topics/${t.slug}`}
                      className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900"
                    >
                      {t.label}
                    </Link>
                    {i < topics.length - 1 && <span aria-hidden className="ml-1.5 text-gray-300">·</span>}
                  </span>{" "}
                </span>
              ))}
            </p>
          )}
        </div>

        {/* The wall: rows sized to the window from lg. */}
        <ul
          className="hidden md:grid md:grid-cols-5 md:gap-2 lg:h-[min(calc(100svh-150px),46rem)]"
          style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
        >
          {communities.map((logo) => (
            <li key={logo.id} className="min-h-0">
              <Link
                href={`/buildingtogether/${logo.id}`}
                title={logo.name}
                className="flex h-full min-h-20 items-center justify-center rounded-xl p-3 transition-colors hover:bg-gray-50 lg:min-h-0"
              >
                <span className={`relative block h-[62%] w-full ${isExtremeWordmark(logo) ? "" : "max-w-24"}`}>
                  <Image
                    src={logoSrcOnLight(logo, logo.logo)}
                    alt={logo.name}
                    fill
                    unoptimized
                    sizes="120px"
                    className={`object-contain ${logoOnLight(logo)}`}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Phones: the grouped grid, with See all. */}
        <div className="md:hidden">
          <MobileGroup label="Community groups" items={communities} />
        </div>
      </div>
    </section>
  )
}
