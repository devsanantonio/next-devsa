import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { listCommunities } from "@/lib/communities"
import { montserrat } from "@/components/dreamtech/font"
import { DreamTechCountdown, DreamTechSignOff } from "@/components/dreamtech/clock"
import { DreamTechSchedule } from "@/components/dreamtech/schedule"
import { jsonLdScript } from "@/lib/json-ld"
import { DREAMTECH_COUNT } from "@/lib/dreamtech-event"
import { DREAMTECH_PATH, DREAMTECH_ADDRESS, DREAMTECH_VENUE, DWSA_FACTS } from "@/data/dreamtech/2027"
import { DREAMTECH_DAYS, DREAMTECH_STARTS, clock, meridiem, sessionUrl } from "@/data/dreamtech/schedule-2027"

/**
 * /events/dreamtech: DreamTech at DreamWeek San Antonio 2027, told to DEVSA's audience. /dreamtech redirects here
 * (next.config.ts), the short address for posters and QR codes; "dreamtech" is a reserved event slug.
 *
 * Rebuilt on 2026-12-30 around the schedule, once the call for speakers had closed and the days were set. Until
 * then the page explained DreamTech and asked for talks; now someone arriving wants to know what's on and how to get in.
 * dreamweek.org manages every RSVP, so the page's job is to help DEVSA's audience choose, then hand them to that
 * session's own page there. Never add a second RSVP here.
 *
 *   the poster          the announcement, in the day banners' look (Dec 14): "Technology for people.", the
 *                       partnership and the dates, and one main button, to the schedule
 *   Pick your day.      the schedule, one day at a time or one topic across them all (#schedule;
 *                       components/dreamtech/schedule.tsx, from data/dreamtech/schedule-2027.ts). Each day is a
 *                       full-width band of red, blue or gold, so the hero's color
 *                       carries down the page
 *   where to start      three color panels of three sessions each, for anyone who doesn't know what to pick
 *   Connected for the   the story, shortened: what DreamWeek San Antonio and DreamTech are, why DEVSA, one row of
 *   first time.         figures, theirs linking to the summit's full schedule (#days)
 *   the band            DreamWeek San Antonio's dates, site and hashtag, as their kit asks partners to carry them
 *
 * DreamWeek San Antonio's style throughout, since it is their summit: heavy caps that end in a period (their Gotham;
 * Montserrat stands in, loaded for this route only), their red/blue/gold, their logos untouched and never redrawn.
 * DEVSA's pieces stay DEVSA's: the shipped alt logo, square-cornered buttons (never pills). Naming, per their partner
 * kit: "DreamWeek San Antonio" in full or "DWSA", never "DreamWeek" alone.
 */

/** Re-rendered every ten minutes, so the directory count in the story stays current. */
export const revalidate = 600

const display = "font-(family-name:--font-montserrat) font-black uppercase tracking-[-0.045em]"
const h2 = `${display} text-[clamp(2.4rem,4.6vw,4.5rem)] leading-[0.9]`
/** Every section below the hero shares the hero's container. Headings and short intros are centred; lists and the
 *  schedule read down one left edge. */
const container = "mx-auto w-full max-w-5xl"

const DWSA_SCHEDULE = "https://dreamweek.org/schedule"
/** The layout where the full template bars fit beside the column; the hero's corner crops show everywhere else. */
const BAR_HIDE = "[@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:hidden"

/*
 * Search and share (January 2027). The title leads with what people type (DreamWeek San Antonio 2027, tech, schedule),
 * since few know the name DreamTech yet; the description fits what Google shows (~155 characters). The share title is
 * the hero's headline. The image is the hero itself, rendered from design/dreamtech/og.html. No "| DEVSA" in the title:
 * app/layout.tsx's template adds it.
 */
const TITLE = "DreamWeek San Antonio 2027 Tech Schedule: DreamTech"

const SHARE_TITLE = "Technology for people | DreamTech at DreamWeek San Antonio 2027"
const DESCRIPTION = `DreamTech is DreamWeek San Antonio's tech category, powered by DEVSA: ${DREAMTECH_COUNT} free talks, workshops and build nights on AI, security and more, January 16–29.`
/** Replaces the site-wide list (Python meetup, Linux user group…), which said nothing about this page. */
const KEYWORDS = ["DreamWeek San Antonio 2027", "DreamWeek 2027", "DreamWeek DEVSA", "DreamWeek tech events", "DreamTech", "DreamTech San Antonio", "DWSA 2027", "free AI talks San Antonio", "San Antonio tech events January 2027", "DEVSA"]
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"
const SHARE_ALT = "DreamWeek San Antonio 2027 and DEVSA: Technology for people. DreamTech, January 16–29."
const SHARE_IMAGE = { url: "/dreamtech/og-schedule.png", width: 1200, height: 630, alt: SHARE_ALT }

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: KEYWORDS,
  alternates: { canonical: DREAMTECH_PATH },
  openGraph: { type: "website", title: SHARE_TITLE, description: DESCRIPTION, url: DREAMTECH_PATH, siteName: "DEVSA", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title: SHARE_TITLE, description: DESCRIPTION, images: [SHARE_IMAGE] },
}

const SESSIONS = DREAMTECH_DAYS.flatMap((d) => d.sessions.map((s) => ({ ...s, day: d })))
const STARTS = DREAMTECH_STARTS.map((x) => ({ ...x, sessions: x.slugs.flatMap((slug) => SESSIONS.filter((s) => s.slug === slug)) }))

const solidButton = "rounded-lg bg-white px-6 py-3.5 font-(family-name:--font-montserrat) text-base font-extrabold text-[#14141e] transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

export default async function DreamTechPage() {
  // the directory's live count, as /events and /about read it, so the number is never stale
  const groupCount = (await listCommunities()).length
  // from the whole summit down to DEVSA; the first three are DreamWeek San Antonio's published figures
  const facts = [
    // the events figure opens their whole schedule
    ...DWSA_FACTS.map((f) => ({ ...f, href: f.value === "250+" ? DWSA_SCHEDULE : undefined })),
    { value: String(groupCount), label: "groups connected by DEVSA", href: undefined },
  ]
  const geekdom = {
    "@type": "Place",
    name: DREAMTECH_VENUE.name,
    address: { "@type": "PostalAddress", streetAddress: DREAMTECH_ADDRESS, addressLocality: DREAMTECH_VENUE.city, addressRegion: DREAMTECH_VENUE.region, postalCode: DREAMTECH_VENUE.postal, addressCountry: "US" },
  }
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EventSeries",
    name: "DreamTech at DreamWeek San Antonio 2027",
    description: DESCRIPTION,
    url: `${SITE}${DREAMTECH_PATH}`,
    startDate: "2027-01-16",
    endDate: "2027-01-29",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    image: `${SITE}/dreamtech/og-schedule.png`,
    location: geekdom,
    organizer: { "@type": "Organization", name: "DEVSA", url: SITE },
    isAccessibleForFree: true,
    subEvent: [
      ...SESSIONS.map((s) => ({
        "@type": "Event",
        name: s.title,
        ...(s.line && { description: s.line }),
        eventStatus: "https://schema.org/EventScheduled",
        startDate: `${s.day.date}T${s.start}:00-06:00`,
        endDate: `${s.day.date}T${s.end}:00-06:00`,
        url: sessionUrl(s),
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        organizer: s.host ? { "@type": "Organization", name: s.host } : { "@type": "Organization", name: "DEVSA", url: SITE },
        ...(s.people && { performer: s.people.map((x) => ({ "@type": "Person", name: x.name })) }),
        location: s.at
          ? { "@type": "Place", name: s.at.name, address: { "@type": "PostalAddress", streetAddress: s.at.street, addressLocality: "San Antonio", addressRegion: "TX", postalCode: s.at.postal, addressCountry: "US" } }
          : geekdom,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD", url: sessionUrl(s) },
      })),
    ],
    superEvent: { "@type": "Event", name: "DreamWeek San Antonio 2027", url: "https://dreamweek.org", startDate: "2027-01-15", endDate: "2027-01-31", location: { "@type": "City", name: "San Antonio", address: { "@type": "PostalAddress", addressLocality: "San Antonio", addressRegion: "TX", addressCountry: "US" } }, organizer: { "@type": "Organization", name: "DreamWeek San Antonio", url: "https://dreamweek.org" } },
  }

  return (
    <main className={`${montserrat.variable} overflow-x-clip bg-[#14141e] text-white [--gutter:1.5rem] md:[--gutter:3rem] xl:[--gutter:5rem]`} data-bg-type="dark">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />

      {/* The announcement, in the look of DEVSA's DreamTech day banners on dreamweek.org (Dec 14): DreamWeek San
          Antonio's own template bars down both sides, cropped from their partner kit's base and never redrawn; centred,
          the headline (no eyebrow: the banners' "Empower → DreamTech" line came off the page, Jesse, Dec 14), one blue line and one line of facts; then the asks;
          and the three marks in a row as the signature, DreamWeek San Antonio's primary logo first. It replaces three
          full-bleed bands of red, blue and gold that carried the dates, Geekdom and the deadline: the banners dropped
          their bands (Dec 13), and the facts now sit in the line under the headline and the deadline under the buttons.
          The bars' ground (#14141a) is the page's, so their edges don't show. The images
          are trimmed of the template's bottom three rows, which were grey and drew a line under the hero (Dec 14).
          Text colours on #14141e: #5ab0ea 7.4:1, #c7ccdb 11:1, gold 10.4:1. */}
      {/* Bars: each template image whole, at the hero's full height, as the banners show it (zoomed out, Dec 14), so a
          bar is 42% of the hero's height wide. They show only where both fit beside the column (a landscape screen at
          least 3:2 and 1024px wide: MacBooks and external monitors); the section pads by that same width, so the
          column is centred in the space between them. Narrower or taller screens get the column alone. */}
      <section className="relative flex min-h-svh flex-col items-center justify-center overflow-clip bg-[#14141e] [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:px-[42svh]">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden aspect-[480/1143] [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:block">
          <Image src="/dreamtech/dwsa27-bars-left.png" alt="" fill priority sizes="42svh" className="dt-drift object-cover" />
        </div>
        <div aria-hidden className="dt-right pointer-events-none absolute inset-y-0 right-0 hidden aspect-[480/1143] [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:block">
          <Image src="/dreamtech/dwsa27-bars-right.png" alt="" fill priority sizes="42svh" className="dt-drift object-cover" />
        </div>

        {/* Where the full bars don't fit (phones, tablets, narrow windows), each bar's top group and bottom group sit in
            the four corners, so the DreamWeek San Antonio look survives on the screen most people use. Each box is half
            the image's height (aspect 480/572), so cover shows exactly one group. */}
        {[
          { src: "/dreamtech/dwsa27-bars-left.png", pos: "top-[3.1rem] left-0", fit: "object-top" },
          { src: "/dreamtech/dwsa27-bars-right.png", pos: "top-[3.1rem] right-0", fit: "object-top" },
          { src: "/dreamtech/dwsa27-bars-left.png", pos: "bottom-0 left-0", fit: "object-bottom" },
          { src: "/dreamtech/dwsa27-bars-right.png", pos: "bottom-0 right-0", fit: "object-bottom" },
        ].map((c) => (
          <div key={c.pos + c.src} aria-hidden className={`${c.pos.includes("right-0") ? "dt-right" : ""} pointer-events-none absolute ${c.pos} aspect-[480/572] w-[min(24vw,9rem)] ${BAR_HIDE}`}>
            <Image src={c.src} alt="" fill sizes="9rem" className={`dt-drift object-cover ${c.fit}`} />
          </div>
        ))}

        <div className="relative flex w-full max-w-5xl flex-col items-center px-(--gutter) pb-14 pt-28 text-center [@media(max-height:820px)]:pb-10 [@media(max-height:820px)]:pt-24 [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:px-8">
          {/* DreamWeek San Antonio's own line for DreamTech, and the line that closes DEVSA's speaker posters, so a poster
              and this page say the same thing (Jesse, 2026-12-30). Beside the bars the size follows the room between
              them: 100vw less both bars (84svh) and a margin, over "TECHNOLOGY"'s width in font sizes. */}
          <h1 className={`${display} text-[clamp(2.6rem,min(7vw,11svh),7.5rem)] leading-[0.88] [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:text-[min(7.5rem,12svh,calc((100vw_-_84svh_-_4rem)/7.3))]`}>
            Technology{" "}<br />for people.
          </h1>

          {/* Title, one sentence, the date, one button: nothing else (Jesse, 2026-12-30: with more it was
              "really busy"). The exact days are the schedule's buttons, the marks are with the story (#days), and how to RSVP is the first thing under it. */}
          <p className="mt-7 max-w-xl text-balance text-lg leading-snug text-[#c7ccdb] md:text-[1.4rem] [@media(max-height:820px)]:mt-5">
            DreamTech is the tech category of{" "}
            <span className="font-semibold text-[#5ab0ea]">DreamWeek San Antonio, powered by DEVSA for the first time.</span>{" "}
            Ten free days of talks, workshops and build nights.
          </p>
          <p className="mt-6 text-pretty font-(family-name:--font-montserrat) text-base font-bold text-white md:text-xl">
            <span className="whitespace-nowrap">January 16&ndash;29</span>
            <span className="hidden sm:inline"> &middot; </span><br className="sm:hidden" />
            <span className="whitespace-nowrap">Downtown San Antonio</span>
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3 md:gap-4 [@media(max-height:820px)]:mt-6">
            <a href="#schedule" className={solidButton}>See the schedule</a>
          </div>
        </div>
      </section>

      <section id="schedule" className="scroll-mt-12 bg-[#14141e] pt-20 md:pt-24">
        <div className="px-(--gutter)">
          <h2 className={`${display} text-center text-[clamp(2.9rem,7vw,6rem)] leading-[0.88]`}>Pick your day.</h2>
          <p className="mx-auto mb-10 mt-6 max-w-2xl text-pretty text-center text-lg leading-relaxed text-[#c7ccdb] md:text-xl">
            RSVPs are on dreamweek.org. Sign in once, then RSVP to as many sessions as you like. They&rsquo;re all free.
          </p>
          <DreamTechCountdown className="-mt-5 mb-10 text-center font-(family-name:--font-montserrat) text-lg font-extrabold text-[#fbb731] md:text-xl" />
        </div>
        <DreamTechSchedule />
      </section>

      <section aria-labelledby="start" className="bg-[#14141e]">
        <h2 id="start" className={`${display} text-balance px-(--gutter) py-16 text-center text-[clamp(2.4rem,5.4vw,4.75rem)] leading-[0.9] md:py-20`}>Not sure where to start?</h2>
        {/* Side by side, the three panels share five rows (title, line, three sessions) through subgrid, so every rule and
            title lines up however the text wraps; on a MacBook Air they had stepped (Jesse, 2026-12-30). Titles are
            always two lines for the same reason. */}
        <div className="grid lg:grid-cols-3 lg:grid-rows-[repeat(5,auto)]">
          {STARTS.map((x, i) => (
            <div key={x.line} className={`px-(--gutter) py-12 lg:row-span-5 lg:grid lg:grid-rows-subgrid lg:px-10 lg:py-14 ${["bg-[#fbb731] text-[#14141e]", "bg-[#ee3e2e] text-[#14141e]", "bg-[#0076c6] text-white"][i]}`}>
              <h3 className={`${display} text-[clamp(2.2rem,3.4vw,3.25rem)] leading-[0.9] lg:text-[clamp(1.9rem,3vw,3.25rem)]`}>{x.title[0]}{" "}<br />{x.title[1]}.</h3>
              <p className="mt-4 text-lg font-semibold leading-snug">{x.line}</p>
              <ul className="mt-8 border-t-2 border-current lg:row-span-3 lg:grid lg:grid-rows-subgrid">
                {x.sessions.map((s) => (
                  <li key={s.slug} className="border-b-2 border-current">
                    <a href={sessionUrl(s)} target="_blank" rel="noopener noreferrer" className="group block py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                      <span className="block text-base font-semibold">{s.day.weekday.slice(0, 3)}, Jan {s.day.day}, {clock(s.start)} {meridiem(s.start)}</span>
                      <span className="mt-1 block text-pretty text-xl font-bold leading-tight decoration-2 underline-offset-4 group-hover:underline">{s.title} <span aria-hidden>&#8599;</span></span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* The story, in one section (Jesse, 2026-12-07: the page ran long; this was three sections saying overlapping
          things). Two short paragraphs, DreamWeek San Antonio's then DEVSA's; and one row of figures, theirs
          and ours. The address moved up to each day's band in the schedule and the Official Event badge came off, since the band below
          carries nearly the same mark (Jesse, 2026-12-30). The dates are in the hero, so nothing here repeats them (Dec 14: the "9 days, January 19–29" figure became DWSA's 15 categories for the same reason). No list of subjects or audiences: DEVSA curates the sessions from its own network, and a
          published topic list would promise a program the call hasn't produced yet. Figures: DWSA's are from its
          partner deck (the 300K+ participants counts the MLK March, so it stays off); the groups are the directory's
          live count. */}
      <section id="days" className="scroll-mt-12 bg-[#14141e] px-(--gutter) py-24 md:py-32">
        <div className={container}>
          <h2 className={`${h2} text-balance text-center`}>Connected for the first time.</h2>
          {/* the three marks, moved here from the hero (Jesse, 2026-12-30): DreamWeek San Antonio's primary logo first */}
          <div className="mt-10 flex items-center justify-center gap-4 sm:gap-6 md:gap-9">
            <a href="https://dreamweek.org" target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-80">
              <Image src="/dreamtech/dwsa27-logo-reverse.png" alt="DreamWeek San Antonio 2027" width={3000} height={657} className="h-7 w-auto sm:h-10 md:h-14" />
            </a>
            <span aria-hidden className="h-7 w-px bg-white/35 sm:h-9 md:h-12" />
            <Image src="/branding/devsa-alt-logo.svg" alt="DEVSA" width={736} height={552} className="h-7 w-auto sm:h-9 md:h-12" />
            <span aria-hidden className="h-7 w-px bg-white/35 sm:h-9 md:h-12" />
            <Link href="/buildingtogether/geekdom" className="transition-opacity hover:opacity-80">
              <Image src="/dreamtech/geekdom-white.svg" alt="Geekdom" width={200} height={60} className="h-6 w-auto sm:h-8 md:h-11" />
            </Link>
          </div>
          {/* The hero now says what DreamTech is (Dec 14), so this says what the summit is and what's new this year. */}
          <p className="mx-auto mt-8 max-w-3xl text-pretty text-center text-lg leading-relaxed text-[#c7ccdb] md:text-xl">
            DreamWeek San Antonio brings the whole city together every January. <span className="text-white">DreamTech</span> is
            its tech category, and this year a new partnership brought in <span className="text-white">DEVSA</span> to power
            it with San Antonio&apos;s learners and builders.
          </p>

          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
            {facts.map((f, i) => (
              <div key={f.label} className={`relative flex flex-col-reverse items-center justify-end bg-[#14141e] p-6 text-center md:p-8 ${f.href ? "transition-colors hover:bg-[#1f2033]" : ""}`}>
                <dt className="mt-2 text-sm leading-snug text-[#c7ccdb] md:text-base">
                  {f.href ? (
                    // the link covers the whole tile, number included
                    <a href={f.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline decoration-white/40 underline-offset-4 after:absolute after:inset-0 hover:decoration-white focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-white">
                      {f.label} <span aria-hidden>&#8599;</span><span className="sr-only">, DreamWeek San Antonio&apos;s full schedule, opens in a new tab</span>
                    </a>
                  ) : f.label}
                </dt>
                <dd className={`${display} text-[clamp(2.75rem,6vw,5rem)] leading-none tracking-[-0.03em] ${["text-[#fbb731]", "text-[#ff6a5c]", "text-[#5ab0ea]", "text-white"][i]}`}>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* The close: one slim band (Jesse, 2026-12-30: details alone were "so plain", a full-height sign-off "too big").
          DreamWeek San Antonio's "15 years of connections" mark in their kit's own white, for a colored ground; a
          sign-off that keeps up with the date, over the summit's details their kit asks partners to carry; and the way
          back to the schedule. */}
      <section className="bg-[#0076c6] px-(--gutter) py-9 md:py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 text-center md:flex-row md:gap-9 md:text-left">
          <a href="https://dreamweek.org" target="_blank" rel="noopener noreferrer" className="flex-none transition-opacity hover:opacity-80">
            <Image src="/dreamtech/dwsa27-15-connections-white.png" alt="DreamWeek San Antonio, 15 years of connections" width={1200} height={542} className="h-16 w-auto md:h-[4.5rem]" />
          </a>
          <div className="min-w-0 flex-1">
            <p className={`${display} text-balance text-[2rem] leading-[0.95] lg:text-[2.6rem]`}><DreamTechSignOff /></p>
            <p className="mt-2.5 text-pretty text-base font-medium leading-snug">
              <span className="inline-block">DreamWeek San Antonio,&nbsp;</span>
              <span className="inline-block">January 15–31, 2027 <span className="ml-1.5">#DWSA2027</span></span>
            </p>
          </div>
          <a href="#schedule" className={`${solidButton} flex-none`}>See the schedule</a>
        </div>
      </section>
    </main>
  )
}
