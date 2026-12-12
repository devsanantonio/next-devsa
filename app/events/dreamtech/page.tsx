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
 *   the poster          the announcement: the two marks as a lockup, "Bringing the builders to DreamTech.", one
 *                       line on what DreamTech is, the two asks with their deadline (after it, the story and DWSA's
 *                       schedule), and three bands: the dates, Geekdom and the deadline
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
 * one comes back, list only what Jesse confirms is true: no time of day, no recording, no food. The call closes at the end of Sunday, December 20; after that the hero points to the
 * days instead, the forms are gone, and both routes refuse late submissions.
 */

/** Re-rendered every ten minutes, so the page closes itself within ten minutes of the deadline without a deploy
 *  (the routes refuse late submissions on the minute either way). */
export const revalidate = 600

const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-montserrat", display: "swap" })
const display = "font-(family-name:--font-montserrat) font-black uppercase tracking-[-0.045em]"
const label = "font-(family-name:--font-montserrat) text-sm font-extrabold uppercase tracking-[0.2em]"
const h2 = `${display} text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.88]`
const RED = "#ee3e2e"
const BLUE = "#0076c6"
const GOLD = "#fbb731"
const DWSA_SCHEDULE = "https://dreamweek.org/schedule"

/*
 * Search and share, matched to the page (2026-12-07). The title keeps what people search for (DreamTech, DreamWeek
 * San Antonio 2027, the call); the share title is the hero's headline. Description and image follow the call: while
 * it's open they ask (speak or host, the deadline); after December 20 they inform (the days, the room). The images are
 * the hero itself, rendered from design/dreamtech/og.html: public/dreamtech/og-open.png and og-closed.png. The
 * titles carry no "| DEVSA": app/layout.tsx's template adds it (both had it once, and the tab read "| DEVSA | DEVSA").
 */
const TITLE = "DreamTech at DreamWeek San Antonio 2027: Speak or Host"
const TITLE_CLOSED = "DreamTech at DreamWeek San Antonio 2027"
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

/**
 * The hero's three bands, in DreamWeek San Antonio's colours with the text colour each one passes AA in. The date band
 * says "DreamTech", not "Week one/two" (2026-12-07): beside DWSA's mark a bare range or "week one" read as the
 * summit's own dates, which run January 15–31. Its two ranges are all of DreamTech (DEVSA's days and its partners'
 * events, one programme; Jesse, 2026-12-07), in one band since 2026-12-08, when Geekdom confirmed the dates and took
 * the second band, as the social posters credit it. The third is the one fact with a clock on it while the call is
 * open, its deadline; after it, that DreamTech is part of the summit.
 */
const heroBands = (open: boolean) => [
  { label: "DreamTech", value: "Jan 19–23 · Jan 26–29", bg: RED, ink: "#14141e" },
  { label: "Geekdom", value: DREAMTECH_ADDRESS, bg: BLUE, ink: "#ffffff" },
  open
    ? { label: "Apply by", value: "Sun · Dec 20", bg: GOLD, ink: "#14141e" }
    : { label: "DreamWeek San Antonio", value: "Jan 15–31", bg: GOLD, ink: "#14141e" },
]

export default async function DreamTechPage() {
  const open = callOpenNow()
  // the directory's live count, as /events and /about read it, so the number is never stale
  const groupCount = (await listCommunities()).length
  const facts = [
    ...DWSA_FACTS.slice(0, 2),
    { value: String(groupCount), label: "groups DEVSA connects" },
    { value: "9 days", label: "of DreamTech, January 19–29" },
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
    // the rest of DreamTech, by its own hosts, as the page lists it ("Also on DreamTech")
    subEvent: DREAMTECH_ALSO.map((e) => ({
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

      {/* The announcement (rebuilt from scratch, 2026-12-07). The headline is the news, not the category's name: DEVSA
          brings San Antonio's builders to DreamTech ("builders", DEVSA's word for its audience, over "the tech": people, not technology; Jesse, 2026-12-07). Centred, a poster rather than a page header, with the two marks above
          it as the signature of the partnership. The base of the hero is three full-bleed bands in DreamWeek San
          Antonio's red, blue and gold that carry the facts (the dates, Geekdom, the deadline), so the stripes do a job
          instead of decorating. Bands are straight; never a chevron, which would read as a redraw of their mark. Text
          colour per band is measured: ink on red (4.7:1) and gold (10.4:1), white on blue (4.8:1). */}
      <section className="relative flex min-h-svh flex-col bg-[#14141e]">
        <style>{`@keyframes band-in { from { clip-path: inset(0 0 0 100%) } to { clip-path: inset(0) } }`}</style>
        <div className="flex flex-1 flex-col items-center justify-center px-(--gutter) pb-12 pt-24 text-center md:pb-14 [@media(max-height:820px)]:pb-8 [@media(max-height:820px)]:pt-20">
          <div className="flex items-center gap-5 md:gap-7">
            <Image src="/dreamtech/dwsa27-logo-15th-reverse.png" alt="DreamWeek San Antonio 2027, 15 years" width={1200} height={239} priority className="h-auto w-[min(46vw,300px)]" />
            <span aria-hidden className="h-11 w-px bg-white/40 md:h-14" />
            <Image src="/branding/devsa-alt-logo.svg" alt="DEVSA" width={736} height={552} priority className="h-11 w-auto md:h-14" />
          </div>

          <h1 className={`${display} mt-10 text-balance text-[clamp(2.9rem,min(6.6vw,12svh),9rem)] leading-[0.86] md:mt-12 [@media(max-height:820px)]:mt-6`}>
            Bringing the builders<br className="hidden sm:block" />{" "}
            <span style={{ color: "#5ab0ea" }}>to DreamTech.</span>
          </h1>

          <p className="mt-7 max-w-3xl text-pretty text-lg leading-relaxed text-[#c7ccdb] md:text-2xl [@media(max-height:820px)]:mt-5 [@media(max-height:820px)]:md:text-xl">
            DreamTech is DreamWeek San Antonio&apos;s tech category. This January{" "}
            <span className="text-white">San Antonio&apos;s learners and builders power it</span>: nine days of talks,
            workshops and demos downtown.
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
        </div>

        <ul className="font-(family-name:--font-montserrat) text-base font-extrabold uppercase tracking-[0.08em] md:text-xl">
          {heroBands(open).map((b, i) => (
            <li
              key={b.value}
              className="flex items-baseline justify-between gap-4 px-(--gutter) py-3.5 motion-safe:animate-[band-in_0.9s_cubic-bezier(0.22,1,0.36,1)_both] md:py-4 [@media(max-height:820px)]:py-2.5 [@media(max-height:820px)]:md:py-2.5"
              style={{ background: b.bg, color: b.ink, animationDelay: `${250 + i * 140}ms` }}
            >
              <span>{b.label}</span>
              {/* wraps only between its parts, so "110 E Houston St, 3rd Floor" never breaks inside "3rd Floor" on a phone */}
              <span className="text-right">
                {b.value.split(", ").map((part, j, all) => (
                  <span key={part}><span className="whitespace-nowrap">{part}{j < all.length - 1 ? "," : ""}</span>{j < all.length - 1 ? " " : ""}</span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* The story, in one section (Jesse, 2026-12-07: the page ran long; this was three sections saying overlapping
          things). Two short paragraphs, DreamWeek San Antonio's then DEVSA's; one row of figures, theirs and ours; and
          the room and the badge. The dates and the address are already in the hero's bands, so nothing here repeats
          them as a schedule. No list of subjects or audiences: DEVSA curates the sessions from its own network, and a
          published topic list would promise a program the call hasn't produced yet. Figures: DWSA's are from its
          partner deck (the 300K+ participants counts the MLK March, so it stays off); the groups are the directory's
          live count. */}
      <section id="days" className="scroll-mt-16 bg-[#1e1e2c] px-(--gutter) py-20 md:py-28">
        <h2 className={h2}>Technology<br />for people.</h2>
        <p className="mt-10 max-w-4xl text-pretty text-xl leading-relaxed text-[#c7ccdb] md:text-2xl">
          <span className="text-white">DreamTech</span> is the tech category of DreamWeek San Antonio, the city&apos;s
          community-curated summit, where every January local partners host events across fifteen categories. This year
          DreamWeek San Antonio brought in <span className="text-white">DEVSA</span> to curate it from the community
          DEVSA has connected since 2024: San Antonio&apos;s learners and builders, and the groups and student orgs they
          gather in.
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse bg-[#1e1e2c] p-6 md:p-8">
              <dt className="mt-2 text-sm leading-snug text-[#c7ccdb] md:text-base">{f.label}</dt>
              <dd className={`${display} text-[clamp(2rem,4vw,3.5rem)] leading-none tracking-[-0.03em]`}>{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-6">
            <Link href="/buildingtogether/geekdom" className="flex-none transition-opacity hover:opacity-80">
              <Image src="/dreamtech/geekdom-white.svg" alt="Geekdom" width={375} height={142} className="h-auto w-32" />
            </Link>
            <p className="text-base leading-relaxed text-[#c7ccdb]">
              <span className="font-semibold text-white">The room where DreamTech comes together</span><br />
              {DREAMTECH_ADDRESS}, downtown San Antonio
            </p>
          </div>
          <div className="flex items-center gap-5">
            <Image src="/dreamtech/dwsa27-official-event-badge-light.png" alt="Official DWSA2027 event" width={1200} height={673} className="h-auto w-24 flex-none" />
            <p className="max-w-sm text-base leading-relaxed text-[#c7ccdb]">
              Official events of DreamWeek San Antonio. The whole summit is on{" "}
              <a href={DWSA_SCHEDULE} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">its schedule</a>.
            </p>
          </div>
        </div>

        {/* The rest of DreamTech, booked by its own hosts. One programme, not two: no "not DEVSA's" framing, just each
            event with its host, as any listing credits a host, and its RSVP on dreamweek.org, where it happens. */}
        <div className="mt-14 border-t border-white/15 pt-10">
          <h3 className={`${display} text-[clamp(1.6rem,2.6vw,2.4rem)] leading-none tracking-[-0.03em]`}>Also on DreamTech.</h3>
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
        </div>
      </section>

      {/* Both calls in one section, as a switch (components/dreamtech/take-part.tsx). The hero links to #talk and #host;
          both anchors are here, and the hash picks the panel. Each panel has its form and a badge sticker in DreamWeek
          San Antonio's colours, the bands sticker for that call (design/stickers/dreamtech.html, bands-talk and bands-org). */}
      <section id="talk" className="scroll-mt-16 bg-[#14141e] px-(--gutter) py-20 md:py-28">
        <span id="host" className="block scroll-mt-16" aria-hidden />
        <h2 className={h2}>Take part.</h2>
        {/* DEVSA's own call, a feeler to its audience for its six days, not DreamWeek San Antonio's or DreamTech's
            submission process (Jesse, 2026-12-10), so it says whose it is. */}
        {open && (
          <p className="mt-5 text-lg text-white">
            <span className="font-semibold">DEVSA is lining up talks and hosts for its DreamTech days.</span> The call closes{" "}
            {DREAMTECH_CLOSES_LABEL}. You&apos;ll hear back by email either way.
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
      </section>

      {/* the summit's own details, as their kit asks partners to carry them */}
      <section className="bg-[#0076c6] px-(--gutter) py-10">
        <div className={`${label} flex flex-col gap-4 tracking-[0.16em] md:flex-row md:items-center md:justify-between`}>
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
