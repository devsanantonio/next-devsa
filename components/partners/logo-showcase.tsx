"use client"

import type { TopicFilter } from "@/lib/community-topics"
import { useState } from "react"
import { logoOnLight, logoSrcOnLight } from "@/lib/logo-invert"
import Image from "next/image"
import Link from "next/link"

type LogoType = "community" | "partner"

export interface LogoItem {
  id: string
  name: string
  logo: string
  type: LogoType
}

/** Phones show four rows of three before "See all". */
const COLLAPSED = 12

/**
 * The name as it fits under a logo: "San Antonio Hackers Association (SAHA)" goes by its initials, and "GRC
 * Engineering Club - San Antonio Chapter" drops the chapter. The full name stays on the link and the group's page.
 */
function shortName(name: string) {
  const initials = name.match(/\(([A-Z]{2,})\)\s*$/)
  return initials ? initials[1] : name.replace(/\s+[-–]\s+.*\bChapter\s*$/i, "").trim()
}

/**
 * Every Group, in One Place: the title and one line on top, then every group and student org across the full width,
 * its name under its logo, then the topic links.
 *
 * Rebuilt January 2027. The November version put the words on the left and bare logos on the right, with each name
 * only in a tooltip, so a newcomer couldn't tell who most of them were, and the marks were held to 48px. Eight
 * across from lg keeps four rows on one laptop screen; the logos take their height from the window so a 13"
 * MacBook Air fits them and a large monitor gets bigger ones.
 *
 * The logos come as a prop from the page, a server component, so every group's link is in the HTML. That holds on
 * phones too: the groups past "See all" are hidden with CSS, not left out.
 */
export function LogoShowcase({ logos, topics = [] }: { logos: LogoItem[]; topics?: TopicFilter[] }) {
  const [open, setOpen] = useState(false)
  const communities = logos.filter((l) => l.type === "community")

  return (
    <section
      id="groups"
      className="flex w-full scroll-mt-20 flex-col justify-center bg-white py-16 sm:py-20 lg:min-h-[calc(100svh-48px)] lg:py-10"
      data-bg-type="light"
    >
      <div className="page-shell w-full">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-14">
          <h2 className="text-balance font-sans text-gray-900 leading-[0.95] text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[-0.03em]">
            Every Group, <span className="text-gray-600 font-serif font-normal">in One Place</span>.
          </h2>
          <p className="max-w-lg text-pretty text-lg leading-relaxed text-gray-600">
            Every community group and student org on the calendar. Open any one for what they do and when they meet.
          </p>
        </div>

        <ul
          id="group-logos"
          className="mt-10 grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 md:grid-cols-6 lg:mt-[clamp(1.25rem,4svh,3rem)] lg:grid-cols-8 lg:gap-y-[clamp(0rem,1.2svh,1rem)]"
        >
          {communities.map((logo, i) => (
            <li key={logo.id} className={!open && i >= COLLAPSED ? "hidden md:block" : undefined}>
              <Link
                href={`/buildingtogether/${logo.id}`}
                title={logo.name}
                className="group flex h-full flex-col items-center gap-3 rounded-xl px-1 py-2 text-center transition-colors hover:bg-gray-50"
              >
                <span className="relative block h-14 w-full max-w-24 lg:h-[clamp(2.75rem,7.2svh,5rem)] lg:max-w-28">
                  <Image
                    src={logoSrcOnLight(logo, logo.logo)}
                    alt=""
                    fill
                    unoptimized
                    sizes="112px"
                    className={`object-contain ${logoOnLight(logo)}`}
                  />
                </span>
                <span className="min-h-8 text-balance text-[13px] leading-4 text-gray-600 group-hover:text-gray-900">
                  {shortName(logo.name)}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {communities.length > COLLAPSED && (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="group-logos"
            className="mt-6 w-full rounded-xl border border-gray-300 py-3 text-base font-semibold text-gray-900 md:hidden"
          >
            {open ? "Show fewer" : `See all ${communities.length} groups`}
          </button>
        )}

        {/* Straight to a topic's page (/buildingtogether/topics/<slug>), for the reader who knows what they want to
            learn and not who runs it. Real pages, so the links count for search. */}
        {topics.length > 0 && (
          <p className="mt-8 border-t border-gray-200 pt-5 text-base leading-8 text-gray-600 lg:mt-[clamp(0.75rem,2svh,2rem)] lg:pt-4">
            <span className="mr-3">Find a group:</span>
            {topics.map((t) => (
              <span key={t.slug}>
                <Link
                  href={`/buildingtogether/topics/${t.slug}`}
                  className="mr-3 inline-block whitespace-nowrap font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900"
                >
                  {t.label}
                </Link>{" "}
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  )
}
