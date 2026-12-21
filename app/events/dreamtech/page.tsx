import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Montserrat } from "next/font/google"
import { listCommunities } from "@/lib/communities"
import { HostForm, SpeakerForm } from "@/components/dreamtech/dreamtech-forms"
import { TakePart } from "@/components/dreamtech/take-part"
import { jsonLdScript } from "@/lib/json-ld"
import {
  DREAMTECH_CLOSES_LABEL,
  DREAMTECH_PATH,
  DREAMTECH_ADDRESS,
  DREAMTECH_VENUE,
  DREAMTECH_ALSO,
  DWSA_FACTS,
  dreamtechCallOpen,
} from "@/data/dreamtech/2027"

/**
 * /events/dreamtech: DreamTech at DreamWeek San Antonio 2027, told to DEVSA's audience. /dreamtech redirects here
 * (next.config.ts), the short address for posters and QR codes; "dreamtech" is a reserved event slug.
 *
 * Rebuilt from scratch on 2026-12-07 around one decision (Jesse): the page informs first and asks second. This year
 * DEVSA is brought in to bring San Antonio's learners and builders to DreamTech. DEVSA's audience mostly doesn't know
 * DreamWeek San Antonio or DreamTech yet, so a call for speakers on its own means nothing to them. The page explains,
 * then the call is how they take part. It says what is new this year, never what came before: DreamWeek San Antonio
 * is a partner. Then cut to three sections the same day, because it ran long: nothing is said twice.
 *
 *   the poster          the announcement, in the day banners' look (Dec 14): DWSA's template bars on the sides,
 *                       "Bringing the builders to DreamTech." (no eyebrow), who powers it, the dates and
 *                       Geekdom, the two asks with their deadline (after it, the story and DWSA's schedule), and
 *                       DWSA, DEVSA and Geekdom's marks in a row
 *   Technology for      the story: what DreamWeek San Antonio and DreamTech are, why DEVSA, one row of figures (theirs
 *   people.             and ours), Geekdom and the Official Event badge (#days)
 *   Take part.          both calls behind one switch, each with its form (#talk, #host)
 *   the band            DreamWeek San Antonio's dates, site and hashtag, as their kit asks partners to carry them
 *
 * DreamWeek San Antonio's style throughout, since it is their summit: heavy caps that end in a period (their Gotham;
 * Montserrat stands in, loaded for this route only), their red/blue/gold, their logos untouched and never redrawn.
 * DEVSA's pieces stay DEVSA's: the shipped alt logo, square-cornered buttons (never pills). Naming, per their partner
 * kit: "DreamWeek San Antonio" in full or "DWSA", never "DreamWeek" alone.
 *
 * The two calls carry no "what you get" lists (taken off, 2026-12-07): each is a paragraph, a sticker and its form. If
 * one comes back, list only what Jesse confirms is true: no time of day, no recording, no food. The call closes at the end of Monday, December 21 (extended from the 20th); after that the hero points to the
 * days instead, the forms are gone, and both routes refuse late submissions.
 */

/** Re-rendered every ten minutes, so the page closes itself within ten minutes of the deadline without a deploy
 *  (the routes refuse late submissions on the minute either way). */
export const revalidate = 600

const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-montserrat", display: "swap" })
const display = "font-(family-name:--font-montserrat) font-black uppercase tracking-[-0.045em]"
const label = "font-(family-name:--font-montserrat) text-sm font-extrabold uppercase tracking-[0.2em]"
const h2 = `${display} text-[clamp(2.4rem,4.6vw,4.5rem)] leading-[0.9]`
/** Every section below the hero shares the hero's centre line: one centred container, headings and short intros
 *  centred, lists and forms left-aligned inside it (Dec 14). */
const container = "mx-auto w-full max-w-5xl"

/** A short straight rule in DreamWeek San Antonio's red, blue and gold that opens each section below the hero, echoing
 *  the hero's template bars without redrawing them (straight, never a chevron, which would read as a redraw of their mark). */
function Rule() {
  return (
    <div aria-hidden className="mx-auto mb-8 flex h-1.5 w-24 overflow-hidden rounded-full">
      <i className="flex-1 bg-[#ee3e2e]" /><i className="flex-1 bg-[#0076c6]" /><i className="flex-1" style={{ background: GOLD }} />
    </div>
  )
}
const GOLD = "#fbb731"
const DWSA_SCHEDULE = "https://dreamweek.org/schedule"
/** The layout where the full template bars fit beside the column; the hero's corner crops show everywhere else. */
const BAR_HIDE = "[@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:hidden"

/*
 * Search and share, matched to the page (2026-12-07). The title keeps what people search for (DreamTech, DreamWeek
 * San Antonio 2027, the call); the share title is the hero's headline. Description and image follow the call: while
 * it's open they ask (speak or host, the deadline); after the call closes they inform (the days, the room). The images are
 * the hero itself, rendered from design/dreamtech/og.html: public/dreamtech/og-open.png and og-closed.png. The
 * titles carry no "| DEVSA": app/layout.tsx's template adds it (both had it once, and the tab read "| DEVSA | DEVSA").
 */
const TITLE = "DreamTech at DreamWeek San Antonio 2027: Speak or Host"
const TITLE_CLOSED = "DreamTech at DreamWeek San Antonio 2027"

/**
 * "Also on DreamTech" (the events other hosts booked, DREAMTECH_ALSO) is hidden while the full schedule is being
 * finalized (Jesse, 2026-12-20). Set this back to true to show the section and its subEvents in the JSON-LD.
 */
const SHOW_ALSO = false
const SHARE_TITLE = "Bringing the builders to DreamTech | DreamWeek San Antonio 2027"
const DESCRIPTION = `DreamWeek San Antonio's tech category, powered this year by San Antonio's learners and builders: nine days of talks, workshops and demos downtown, January 19–29. Give a talk or bring your org by ${DREAMTECH_CLOSES_LABEL}.`
const DESCRIPTION_CLOSED = "DreamWeek San Antonio's tech category, powered this year by San Antonio's learners and builders: nine days of talks, workshops and demos downtown, January 19–29, 2027, with Geekdom as its home."
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"
const SHARE_ALT = "DreamWeek San Antonio 2027 and DEVSA: Bringing the builders to DreamTech, January 19–29"

export function generateMetadata(): Metadata {
  const open = callOpenNow()
  const description = open ? DESCRIPTION : DESCRIPTION_CLOSED
  const image = { url: `/dreamtech/og-${open ? "open" : "closed"}.png`, width: 1200, height: 630, alt: SHARE_ALT }
  return {
    title: open ? TITLE : TITLE_CLOSED,
    description,
    alternates: { canonical: DREAMTECH_PATH },
    openGraph: { type: "website", title: SHARE_TITLE, description, url: DREAMTECH_PATH, siteName: "DEVSA", images: [image] },
    twitter: { card: "summary_large_image", title: SHARE_TITLE, description, images: [image] },
  }
}

/** Whether the call is open for this request. Outside the component, so the render itself stays pure. */
function callOpenNow(): boolean {
  return dreamtechCallOpen()
}

const solidButton = "rounded-lg bg-white px-6 py-3.5 font-(family-name:--font-montserrat) text-base font-extrabold text-[#14141e] transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
const outlineButton = "rounded-lg border-2 border-white/60 px-6 py-3 font-(family-name:--font-montserrat) text-base font-extrabold text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

function Closed({ what }: { what: string }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/6 p-8">
      <p className="text-2xl font-bold text-white">The call for {what} closed {DREAMTECH_CLOSES_LABEL}.</p>
      <p className="mt-2 text-base leading-relaxed text-[#c7ccdb]">
        Thank you to everyone who sent one in; you&apos;ll hear back by email. DreamTech&apos;s events will be on the{" "}
        <Link href="/events" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">community calendar</Link>.
      </p>
    </div>
  )
}

export default async function DreamTechPage() {
  const open = callOpenNow()
  // the directory's live count, as /events and /about read it, so the number is never stale
  const groupCount = (await listCommunities()).length
  const facts = [
    ...DWSA_FACTS.slice(0, 2),
    DWSA_FACTS[2],
    { value: String(groupCount), label: "groups DEVSA connects" },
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
    description: open ? DESCRIPTION : DESCRIPTION_CLOSED,
    url: `${SITE}${DREAMTECH_PATH}`,
    startDate: "2027-01-19",
    endDate: "2027-01-29",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    image: `${SITE}/dreamtech/og-${open ? "open" : "closed"}.png`,
    location: geekdom,
    organizer: { "@type": "Organization", name: "DEVSA", url: SITE },
    // the rest of DreamTech, by its own hosts, as the page lists it ("Also on DreamTech"); off while that section is
    // hidden, so search results never list what the page doesn't
    subEvent: (SHOW_ALSO ? DREAMTECH_ALSO : []).map((e) => ({
      "@type": "Event",
      name: e.title,
      startDate: e.startDate,
      endDate: e.endDate,
      url: e.url,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      organizer: { "@type": "Organization", name: e.host },
      location: e.address
        ? { "@type": "Place", name: e.where, address: { "@type": "PostalAddress", streetAddress: e.address.street, addressLocality: "San Antonio", addressRegion: "TX", postalCode: e.address.postal, addressCountry: "US" } }
        : geekdom,
      isAccessibleForFree: true,
    })),
    superEvent: { "@type": "Event", name: "DreamWeek San Antonio 2027", url: "https://dreamweek.org", startDate: "2027-01-15", endDate: "2027-01-31" },
  }

  return (
    <main className={`${montserrat.variable} overflow-x-hidden bg-[#14141e] text-white [--gutter:1.5rem] md:[--gutter:3rem] xl:[--gutter:5rem]`} data-bg-type="dark">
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
      <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#14141e] [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:px-[42svh]">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden aspect-[480/1143] [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:block">
          <Image src="/dreamtech/dwsa27-bars-left.png" alt="" fill priority sizes="42svh" className="object-cover" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden aspect-[480/1143] [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:block">
          <Image src="/dreamtech/dwsa27-bars-right.png" alt="" fill priority sizes="42svh" className="object-cover" />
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
          <div key={c.pos + c.src} aria-hidden className={`pointer-events-none absolute ${c.pos} aspect-[480/572] w-[min(24vw,9rem)] ${BAR_HIDE}`}>
            <Image src={c.src} alt="" fill sizes="9rem" className={`object-cover ${c.fit}`} />
          </div>
        ))}

        <div className="relative flex w-full max-w-5xl flex-col items-center px-(--gutter) pb-14 pt-28 text-center [@media(max-height:820px)]:pb-10 [@media(max-height:820px)]:pt-24 [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:px-8">
          {/* Three lines, always broken here (a balanced wrap left "THE" alone between the bars). Beside the bars the size
              follows the room between them: 100vw less both bars (84svh) and a margin, over "BRINGING THE"'s width
              of about 7.3 times the font size. */}
          <h1 className={`${display} text-[clamp(2.6rem,min(6vw,11svh),7.5rem)] leading-[0.88] [@media(min-aspect-ratio:3/2)_and_(min-width:1024px)]:text-[min(7.5rem,11svh,calc((100vw_-_84svh_-_4rem)/7.6))]`}>
            Bringing the<br />builders to<br />DreamTech.
          </h1>

          {/* Says what DreamTech is, leading with the platform (Dec 14): the eyebrow and the old paragraph had carried it.
              Not "powered by San Antonio's learners and builders": "builders" twice in three lines. */}
          <p className="mt-6 text-pretty font-(family-name:--font-montserrat) text-xl font-bold text-[#5ab0ea] md:text-3xl [@media(max-height:820px)]:mt-4">
            DreamWeek San Antonio&apos;s tech category
          </p>
          <p className="mt-2 text-pretty font-(family-name:--font-montserrat) text-base font-semibold text-[#c7ccdb] md:text-xl">
            <span className="whitespace-nowrap">Jan 19&ndash;23 &amp; 26&ndash;29, 2027</span>
            <span className="hidden sm:inline"> &middot; </span><br className="sm:hidden" />
            <span className="whitespace-nowrap">Geekdom, 3rd Floor</span>
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3 md:gap-4 [@media(max-height:820px)]:mt-6">
            {open ? (
              <>
                <a href="#talk" className={solidButton}>Give a talk</a>
                <a href="#host" className={outlineButton}>Host an event</a>
              </>
            ) : (
              <>
                <a href="#days" className={solidButton}>About DreamTech</a>
                <a href={DWSA_SCHEDULE} target="_blank" rel="noopener noreferrer" className={outlineButton}>DreamWeek San Antonio&apos;s schedule</a>
              </>
            )}
          </div>
          <p className={`${label} mt-5 text-xs md:text-sm`} style={{ color: GOLD }}>
            {open ? `Apply by ${DREAMTECH_CLOSES_LABEL}` : "Part of DreamWeek San Antonio · Jan 15–31"}
          </p>
          {/* While the call is open both buttons are for speakers and hosts; this is the path for everyone coming to
              watch, and the registration link DreamWeek San Antonio's kit asks partners to carry. RSVPs happen on
              dreamweek.org. Once DEVSA's days are approved, point it at their listings. After the call it is the
              outline button above. No dates or hours here: DreamTech's range includes partners' events with their own. */}
          {open && (
            <a href={DWSA_SCHEDULE} target="_blank" rel="noopener noreferrer" className="mt-3 text-sm font-semibold text-[#c7ccdb] underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white md:text-base">
              Just coming to watch? RSVP on dreamweek.org &#8599;
            </a>
          )}

          <div className="mt-12 flex items-center gap-3.5 sm:gap-5 md:mt-14 md:gap-7 [@media(max-height:820px)]:mt-8">
            <Image src="/dreamtech/dwsa27-logo-reverse.png" alt="DreamWeek San Antonio 2027" width={3000} height={657} priority className="h-7 w-auto sm:h-9 md:h-12" />
            <span aria-hidden className="h-6 w-px bg-white/35 sm:h-8 md:h-11" />
            <Image src="/branding/devsa-alt-logo.svg" alt="DEVSA" width={736} height={552} priority className="h-7 w-auto sm:h-8 md:h-10" />
            <span aria-hidden className="h-6 w-px bg-white/35 sm:h-8 md:h-11" />
            <Image src="/dreamtech/geekdom-white.svg" alt="Geekdom" width={200} height={60} className="h-6 w-auto sm:h-7 md:h-9" />
          </div>
        </div>
      </section>

      {/* The story, in one section (Jesse, 2026-12-07: the page ran long; this was three sections saying overlapping
          things). Two short paragraphs, DreamWeek San Antonio's then DEVSA's; one row of figures, theirs and ours; and
          the room and the badge. The dates and the address are already in the hero, so nothing here repeats them as a
          schedule (Dec 14: the "9 days, January 19–29" figure became DWSA's 15 categories for the same reason). No list of subjects or audiences: DEVSA curates the sessions from its own network, and a
          published topic list would promise a program the call hasn't produced yet. Figures: DWSA's are from its
          partner deck (the 300K+ participants counts the MLK March, so it stays off); the groups are the directory's
          live count. */}
      <section id="days" className="scroll-mt-16 bg-[#14141e] px-(--gutter) py-20 md:py-28">
        <div className={container}>
          <Rule />
          <h2 className={`${h2} text-center`}>Technology for people.</h2>
          {/* The hero now says what DreamTech is (Dec 14), so this says what the summit is and what's new this year. */}
          <p className="mx-auto mt-8 max-w-3xl text-pretty text-center text-lg leading-relaxed text-[#c7ccdb] md:text-xl">
            Every January, DreamWeek San Antonio&apos;s local partners host events across fifteen categories in a summit the
            city builds itself. This year it brought in <span className="text-white">DEVSA</span> to curate{" "}
            <span className="text-white">DreamTech</span> from the community DEVSA has connected since 2024: San
            Antonio&apos;s learners and builders, and the groups and student orgs they gather in.
          </p>

          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse items-center justify-end bg-[#14141e] p-6 text-center md:p-8">
                <dt className="mt-2 text-sm leading-snug text-[#c7ccdb] md:text-base">{f.label}</dt>
                <dd className={`${display} text-[clamp(2rem,3.6vw,3.25rem)] leading-none tracking-[-0.03em]`}>{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-12">
            <div className="flex items-center gap-6">
              <Link href="/buildingtogether/geekdom" className="flex-none transition-opacity hover:opacity-80">
                <Image src="/dreamtech/geekdom-white.svg" alt="Geekdom" width={375} height={142} className="h-auto w-28" />
              </Link>
              <p className="text-base leading-relaxed text-[#c7ccdb]">
                <span className="font-semibold text-white">The room where DreamTech comes together</span><br />
                {DREAMTECH_ADDRESS}, downtown San Antonio
              </p>
            </div>
            <div className="flex items-center gap-5 md:justify-end">
              <Image src="/dreamtech/dwsa27-official-event-badge-light.png" alt="Official DWSA2027 event" width={1200} height={673} className="h-auto w-24 flex-none" />
              <p className="max-w-sm text-base leading-relaxed text-[#c7ccdb]">
                Official events of DreamWeek San Antonio. The whole summit is on{" "}
                <a href={DWSA_SCHEDULE} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">its schedule</a>.
              </p>
            </div>
          </div>
        </div>

        {/* The rest of DreamTech, booked by its own hosts. One programme, not two: no "not DEVSA's" framing, just each
            event with its host, as any listing credits a host, and its RSVP on dreamweek.org, where it happens.
            Hidden until the full schedule is final (SHOW_ALSO). */}
        {SHOW_ALSO && <div className={`${container} mt-20 md:mt-24`}>
          <h3 className={`${display} text-center text-[clamp(1.8rem,3vw,2.6rem)] leading-none tracking-[-0.03em]`}>Also on DreamTech.</h3>
          <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {DREAMTECH_ALSO.map((e) => (
              <li key={e.url} className="grid gap-x-8 gap-y-3 py-6 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-center">
                <p>
                  <span className="block text-sm font-semibold uppercase tracking-[0.14em] text-[#c7ccdb]">{e.day}</span>
                  <span className={`${display} mt-1 block whitespace-nowrap text-[1.6rem] leading-none tracking-[-0.03em]`}>{e.date}</span>
                </p>
                <div>
                  <p className="text-lg font-semibold text-white md:text-xl">{e.title}</p>
                  <p className="mt-1 text-base text-[#c7ccdb]">{e.host} · {e.where}</p>
                </div>
                <a href={e.url} target="_blank" rel="noopener noreferrer" className="justify-self-start rounded-lg border-2 border-white/60 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10 sm:justify-self-end">
                  Free · RSVP on dreamweek.org
                </a>
              </li>
            ))}
          </ul>
        </div>}
      </section>

      {/* Both calls in one section, as a switch (components/dreamtech/take-part.tsx). The hero links to #talk and #host;
          both anchors are here, and the hash picks the panel. Each panel has its form and a badge sticker in DreamWeek
          San Antonio's colours, the bands sticker for that call (design/stickers/dreamtech.html, bands-talk and bands-org). */}
      <section id="talk" className="scroll-mt-16 border-t border-white/10 bg-[#14141e] px-(--gutter) py-20 md:py-28">
        <span id="host" className="block scroll-mt-16" aria-hidden />
        <div className={container}>
        <Rule />
        <h2 className={`${h2} text-center`}>Take part.</h2>
        {/* DEVSA's own call, a feeler to its audience for its six days, not DreamWeek San Antonio's or DreamTech's
            submission process (Jesse, 2026-12-10), so it says whose it is. */}
        {open && (
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-center text-lg text-[#c7ccdb]">
            <span className="font-semibold text-white">DEVSA is lining up talks and hosts for its DreamTech days.</span> The call
            closes {DREAMTECH_CLOSES_LABEL}. You&apos;ll hear back by email either way.
          </p>
        )}
        <div className="mt-10">
          <TakePart
            talk={
              <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
                <div>
                  <p className="text-pretty text-lg leading-relaxed text-[#c7ccdb]">
                    Teach something, show something you built, or tell the room what you learned the hard way. Talks,
                    lightning talks, workshops and demos, for every level. First-time speakers are welcome.
                  </p>
                  {/* An AI-engineering afternoon is being considered as a pop-up conference on one of DEVSA's days; its
                      name isn't confirmed, so this asks for the talks without naming it (Jesse, 2026-12-10). */}
                  <p className="mt-6 text-pretty text-lg leading-relaxed text-[#c7ccdb]">
                    <span className="font-semibold text-white">Building with AI agents?</span> DEVSA is planning an
                    afternoon for developers and engineers during DreamTech: how people actually build with agents, and the
                    tools, tests and guardrails around them. Submit your talk here, and mention it in &ldquo;What it&apos;s about.&rdquo;
                  </p>
                  {/* the panel's sticker, the hero's bands as a die-cut strip (design/stickers/dreamtech.html), under what it gets */}
                  <Image
                    src="/dreamtech/stickers/bands-talk.webp"
                    alt="Call for speakers for DEVSA’s DreamTech days"
                    width={1072}
                    height={522}
                    className="mt-10 w-64 -rotate-3 drop-shadow-[0_14px_22px_rgba(0,0,0,.4)] sm:w-72 lg:mt-12 lg:w-80"
                  />
                </div>
                <div>
                  {open ? <SpeakerForm /> : <Closed what="speakers" />}
                </div>
              </div>
            }
            host={
              <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
                <div>
                  <p className="text-pretty text-lg leading-relaxed text-[#c7ccdb]">
                    Run a student org, a tech group or a club? Host your workshop, build night, panel or demo day during
                    DreamTech, in front of a citywide audience, and we&apos;ll work out the details with you.
                  </p>
                  {/* the panel's sticker, the hero's bands as a die-cut strip (design/stickers/dreamtech.html), under what it gets */}
                  <Image
                    src="/dreamtech/stickers/bands-org.webp"
                    alt="Bring your org to DreamTech"
                    width={1072}
                    height={522}
                    className="mt-10 w-64 rotate-2 drop-shadow-[0_14px_22px_rgba(0,0,0,.4)] sm:w-72 lg:mt-12 lg:w-80"
                  />
                </div>
                <div>
                  {open ? <HostForm /> : <Closed what="hosts" />}
                </div>
              </div>
            }
          />
        </div>
        </div>
      </section>

      {/* the summit's own details, as their kit asks partners to carry them */}
      <section className="bg-[#0076c6] px-(--gutter) py-10">
        <div className={`${label} ${container} flex flex-col items-center gap-4 text-center tracking-[0.16em] md:flex-row md:justify-between md:text-left`}>
          <p>DreamWeek San Antonio · January 15–31, 2027</p>
          <p>
            <a href="https://dreamweek.org" target="_blank" rel="noopener noreferrer" className="underline decoration-white/40 underline-offset-4 hover:decoration-white">dreamweek.org</a>
            <span className="mx-2">·</span>#DWSA2027
          </p>
        </div>
      </section>
    </main>
  )
}
