import { countInWords } from "@/lib/count-words"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { FUNDER_CONTACT } from "@/lib/contact"

/**
 * Why DEVSA exists, on the page where that belongs.
 *
 * ## The subject is the gap, not the founder
 *
 * The first draft of this page was an origin story: the founder's job history,
 * the year he changed careers, the retirement account he spent doing it. All
 * true and all his to tell, and wrong here for a reason that has nothing to do
 * with privacy.
 *
 * This site's whole argument is that DEVSA is infrastructure and the groups
 * run themselves. A founder-centered about page contradicts that quietly, and
 * to a sponsor doing diligence it reads as key-person risk — "what happens if
 * he leaves" is not the thought this page should produce. The board section
 * below is a better answer to "who runs this" than any origin story, because
 * it names more than one person.
 *
 * What came out, specifically: a child in high school, which is biography
 * rather than origin and invites a judgment that has nothing to do with the
 * organization; the 401(k), which is a financial disclosure a sponsor does not
 * need; and the list of three service jobs, which was a résumé. The one part
 * kept is that he came up through service work, because the people this site
 * is for are often doing the same thing now.
 *
 * ## The page leads with the founding, because that is the only part that is
 * ## only here
 *
 * It did not. It opened on "There Were Meetups. Nothing Held Them Together." —
 * which is the *site's* thesis, argued already by the homepage hero and again
 * by the Building Together hero. So the page spent its first screen repeating
 * the site and did not reach its own material until the second paragraph of
 * body copy.
 *
 * Diffed against the other two pages, /about adds exactly two things: when and
 * how DEVSA started, and a URL for "who runs this" that is not an anchor
 * buried in a pitch aimed at somebody else. The headline is now those two
 * dates, and the FoundingFacts strip under the hero is the rest of the packet
 * — founded, incorporated, governed, scale.
 *
 * That packet is the real argument for this page existing. It is not an
 * editorial one. A grantmaker, a corporate sponsorship committee and a
 * journalist all check the same four facts, and before this they were spread
 * across three pages with the founding date written down nowhere at all.
 *
 * ## The hero
 *
 * Full-bleed photograph with the left-to-right ramp, the same construction as
 * /buildingtogether and the homepage, rather than the two-column card this
 * started as.
 *
 * Not the founder in a room of empty chairs, which is what it was: that frame
 * is a portrait, and running it here put the same person in the hero of two
 * top-level pages.
 *
 * Four people at a DEVSA meetup in July 2024, name tags still on, confirmed by
 * Jesse rather than inferred from the frame.
 *
 * The slot briefly held a monochrome shot of a table of people at Geekdom,
 * picked because it looked like the headline. It was a group of interns
 * working out of the Geekdom office — not DEVSA — so the page was telling the
 * wrong story convincingly, which is worse than telling none. What a
 * photograph depicts cannot be read off the file, so this one was checked
 * before it shipped.
 *
 * ## The ramp was softened for this photograph, then put back
 *
 * It is a selfie, so the nearest face sits at about 19% of the frame, under
 * the solid end of the ramp. The ramp was opened up (0.66 by 42% instead of
 * 54%) to rescue him, on the theory that a group photograph missing one of the
 * group is worse than a different photograph.
 *
 * Rendered, it did not rescue him — he is a silhouette either way, because at
 * 19% no realistic ramp is light enough to show a face and still dark enough
 * to carry a headline. What the softening did do was bring the middle of the
 * frame up, so the second and third faces sat directly under the h1 and the
 * subtitle and competed with them.
 *
 * So the stops are the shared ones again. The trade had a cost and no benefit,
 * and the standard ramp also measures better on this image: h1 10.84:1,
 * subtitle 8.66:1, eyebrow 5.87:1 at the usual /55, against 5.67 / 5.66 / 4.17
 * soft — where /55 actually failed its 4.5 floor and forced the eyebrow to
 * /70. Measured against the brightest pixel in every column, not eyeballed.
 *
 * The lesson worth keeping: tune a ramp to a photograph only when a render
 * shows it working. This one was reasoned about and measured, and both said
 * yes while the screen said no.
 *
 * The filename carries the moment rather than the slot, because an asset named
 * about-hero is one that gets replaced in place, and replacing in place is how
 * three images this week went on serving stale bytes from the optimizer.
 */
export function AboutHero() {
  return (
    <section
      className="relative flex flex-col justify-center overflow-hidden bg-black md:min-h-[60dvh] lg:min-h-dvh"
      data-bg-type="dark"
    >
      {/* No photograph on phones: the copy runs the full width there, so the
          room was only ever a dimmed texture behind the words, and the hero is
          type on black at its own height instead of 60% of the screen. The
          tiny phone entry in `sizes` keeps the priority preload from fetching
          a full-width image that is never shown. */}
      {/* The photograph on the right half (Jesse, November 2026: /hero/techday2.webp, chosen over IMG_4048,
          which was tried behind the whole band). A portrait frame, so it takes a column rather than the whole band,
          where cover would crop it to a strip, and fades into the black on its left edge, as the Building Together
          hero's does. No photograph on phones: the copy runs the full width there. */}
      <div aria-hidden className="absolute inset-y-0 right-0 hidden w-[55%] md:block lg:w-[46%]">
        <Image
          src="/hero/techday2.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 767px) 16px, 50vw"
          className="object-cover object-[center_30%]"
        />
        <div className="absolute inset-y-0 left-0 w-2/5 bg-linear-to-r from-black to-transparent" />
      </div>
      {/* Below lg the copy runs the full width, so the ramp alone leaves words
          over the lit part of the room. */}
      <div aria-hidden className="absolute inset-0 z-10 hidden bg-black/55 md:block lg:hidden" />
      {/* The transition out of the hero, the same fade /buildingtogether uses
          so the photograph resolves to the ground below rather than stopping
          on an edge. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 z-20 hidden h-32 bg-linear-to-t from-black to-transparent md:block"
      />

      <div className="page-shell relative z-30 py-20 md:py-28">
        <div className="max-w-3xl">
          <h1 className="font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl">
            {/* Leads with what DEVSA is. Until November 2026 the headline was
                its history, "A Discord Server in 2023. A 501(c)(3) in 2024.";
                that story is still true and still told, one line down, where
                the modest start sets up the claim instead of standing in for
                it. */}
            <span className="block">Community infrastructure</span>
            <span className="block text-balance font-serif font-normal text-white/55">
              for learners and builders.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-xl font-light leading-[1.45] text-white/70 md:text-2xl lg:max-w-[46rem]">
            {/* What the headline's phrase means, in one breath. The phrase was
                "civic infrastructure" until November 2026; "community" says
                whose it is, and doesn't read as policy work beside a partner
                that calls itself an advocacy organization. "Learners and
                builders" is who DEVSA is for, as the branding kit's Audience
                line says: wider than developers, and not "San Antonio tech",
                which names an industry. "Connects" carries the verb the
                homepage's bridge and Building Together's "anywhere they could
                see each other" say in their own words.
                The city is here rather than in the headline, which ran four
                lines on a phone with it. No history and no group count: the
                stats directly below give the Discord start, the 501(c)(3) and
                the number of groups. The non-breaking space keeps "board" from
                landing alone on the last line. */}
            {/* November 2026: "tech groups and student orgs", as the rest of the site says, and "four
                conferences a year", as the timeline below and the donation section say ("a few rooms a year"
                contradicted the timeline once it named the conferences). */}
            {/* No DEVSA FM (Jesse, November 2026): it is content for YouTube, not part of what connects people; it is
                named with the channels in the Discord section. "Them" is the headline's learners and builders (November 2026): DEVSA connects the people, and the
                groups are how it reaches them. It was "One channel for San Antonio's tech groups…". */}
            One channel connecting them with San&nbsp;Antonio&apos;s tech groups,
            student orgs and partners: the calendar, the directory, DEVSA TV
            and four conferences a year. <span className="whitespace-nowrap">A 501(c)(3),</span> run
            by a volunteer&nbsp;board.
          </p>
          {/* One button, the calendar: first in DEVSA's button ranking, and the most direct proof of the line above.
              Donate is in the navbar; the record for funders closes the page. */}
          <Link
            href="/events"
            className="group mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
          >
            Community Calendar
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}

/**
 * The diligence packet, scannable.
 *
 * Four facts, because a grantmaker, a sponsorship committee and a journalist
 * all look for the same four and none of them read the prose first. The last
 * two are live, both from Firestore — the group count and the partner count —
 * so neither can drift the way a written-down number does.
 *
 * The first label says "Started", not "Founded". Founding a thing and opening
 * a Discord server are not the same act — anyone can do the second in under a
 * minute — and using the institutional verb for it both oversells the moment
 * and puts two different foundings in one row, since the cell beside it says
 * the organization was incorporated six months later. "Founded" is reserved
 * for March 2024, which is also what the page's JSON-LD `foundingDate`
 * carries.
 *
 * The partner count replaced a board count that read `boardMembers.length`.
 * Three is a true number and a weak one: a reader scanning for scale sees a
 * small board rather than a governed organization, and the board is named in
 * full further down this page, where "who runs this" is actually answered.
 * Partners is the number that belongs beside the groups, because the two
 * together say how much of the city this reaches.
 *
 * On phones the two dates use short forms (see `short` below) so every value
 * stays on one line at two columns, and the labels line up without reserving
 * height.
 */
export function FoundingFacts({
  communityCount,
  partnerCount,
  eventsSince2024,
}: {
  communityCount?: number
  partnerCount?: number
  /** "600+", from lib/calendar-record.ts. Null when the calendar can't be read: that number is left out. */
  eventsSince2024?: string | null
}) {
  // The record as a line, not a list: four dates on a teal-to-orange rule (the
  // brand's three colours, as on the sponsor packet's record page), then the
  // figures they add up to, set large. It replaced a four-fact strip that held
  // the same dates and counts with no sense of time between them.
  const milestones: { when: string; what: React.ReactNode }[] = [
    { when: "Sept 2023", what: "Started as a Discord server" },
    { when: "Mar 2024", what: <>Incorporated as a <span className="whitespace-nowrap">501(c)(3)</span></> },
    { when: "Apr 2024", what: "DEVSA\u2019s first event, with about ten community groups on the calendar" },
    { when: "Today", what: "The calendar, the directory, DEVSA TV and four conferences a year" },
  ]
  const figures: { value: string; label: React.ReactNode }[] = [
    ...(eventsSince2024 ? [{ value: eventsSince2024, label: "events on the community calendar since 2024" }] : []),
    ...(communityCount ? [{ value: String(communityCount), label: <>community groups, <span className="text-[#007f78]">up from about ten</span></> }] : []),
    ...(partnerCount ? [{ value: String(partnerCount), label: "partners backing the work" }] : []),
  ]
  const dot = ["#00b2a9", "#ef426f", "#ef426f", "#ff8200"]

  return (
    <section className="w-full bg-white" data-bg-type="light">
      <div className="page-shell pt-10 md:pt-24">
        <div className="border-b border-gray-200 pt-4 pb-10 md:pt-6 md:pb-14">
          <ol className="relative grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-8">
            {/* the line: down the side on a phone, across on a wide screen */}
            <span
              aria-hidden="true"
              className="absolute left-1.75 top-2 bottom-2 w-1 rounded-full bg-linear-to-b from-[#00b2a9] via-[#ef426f] to-[#ff8200] md:left-0 md:right-0 md:top-1.75 md:bottom-auto md:h-1 md:w-auto md:bg-linear-to-r"
            />
            {milestones.map((m, i) => (
              <li key={m.when} className="relative pl-10 md:pl-0 md:pt-10">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1 h-4.5 w-4.5 rounded-full border-4 border-white md:top-0"
                  style={{ background: dot[i] }}
                />
                <p className="text-2xl font-semibold leading-tight tracking-[-0.02em] text-gray-900 md:text-3xl">{m.when}</p>
                <p className="mt-2 text-sm leading-snug text-gray-600 md:text-base">{m.what}</p>
              </li>
            ))}
          </ol>
          {figures.length > 0 && (
            <dl className="mt-10 grid grid-cols-1 gap-8 border-t border-gray-200 pt-8 sm:grid-cols-3 md:mt-14 md:pt-10">
              {figures.map((f) => (
                <div key={f.value} className="flex flex-col-reverse">
                  <dt className="mt-2 text-sm font-semibold text-gray-700 md:text-base">{f.label}</dt>
                  <dd className="text-5xl font-semibold leading-none tracking-[-0.03em] tabular-nums text-gray-900 md:text-7xl">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  )
}

/**
 * The story, with the city as its subject.
 *
 * It opens on the problem and on what DEVSA is, before how it started. The
 * first paragraph used to be "The city had meetups…", which said the local
 * half of this; the statement that replaced it adds the city-scale stake (a
 * city that cannot show its builders to each other has a harder time keeping
 * them) and names DEVSA as community infrastructure: something the groups
 * share and lean on, not a product. Everything in it is checkable:
 * San Antonio is the seventh-largest US city, the count comes from the live
 * directory, and the four things listed all exist. No borrowed statistics.
 *
 * It stops short of "and the groups still run themselves": that line is the
 * story's closing beat, further down, and saying it here would spend it.
 */
/**
 * A sticker in the story's right margin, level with the paragraph that names what it shows (Jesse, November 2026).
 * Margin notes, not decoration: never over the text, three in the whole story, still frames (this is the one
 * passage on the site read at length, and a looping sprite beside a paragraph pulls the eye off it), and only from
 * lg, where the column leaves the right half of the screen empty. Decorative, so hidden from screen readers.
 */
function Margin({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute left-[calc(100%+5rem)] top-0 hidden drop-shadow-[0_8px_14px_rgba(0,0,0,.3)] lg:block ${className}`}
    >
      {children}
    </span>
  )
}

export function OriginProse({ communityCount }: { communityCount?: number }) {
  const groups = communityCount ? `${countInWords(communityCount)} tech groups` : "The city's tech groups"
  return (
    <section className="w-full bg-white" data-bg-type="light">
      <div className="page-shell pb-16 pt-14 md:pb-24 md:pt-20">
        {/* The story in Geist Serif: the one passage on the site read at length (November 2026). The
            face has one weight, so emphasis here is full black ink, never bold: "bold" would be smeared on
            by the browser. */}
        <div className="max-w-3xl space-y-6 font-serif text-lg leading-[1.7] text-gray-700 md:text-xl">
          <p className="relative">
            <Margin className="w-48 rotate-[5deg]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sponsor/sticker-hello.webp" alt="" loading="lazy" className="w-full" />
            </Margin>
            San Antonio is one of the largest cities in the country, and it has
            never lacked people who build things. What it lacks is anything that
            connects them. {groups} run their own meetups, on their own
            calendars, for their own audiences, and from the outside there is no
            way to see them all. A student finishing a program, a developer new to the
            city, an engineer deciding whether to stay: none of them has one
            place to find the people doing the work they want to do. People stay
            where they&apos;ve found their people, and a city that can&apos;t
            show its builders to each other has a harder time keeping them.
          </p>
          {/* One sentence (November 2026). It listed the calendar, the directory, DEVSA TV, DEVSA FM and the
              conferences, which the hero and the timeline's "Today" already list, and "a volunteer board runs it as a
              501(c)(3)", which Who Runs It and the record say. The TV and FM stickers that sat beside it went with
              the list: a margin sticker sits level with the paragraph that names it. */}
          <p>
            DEVSA is the{" "}
            <strong className="font-normal text-gray-950">community infrastructure</strong>{" "}
            that connects them.
          </p>
          <p>
            DEVSA started in September 2023 as a Discord server, which is not
            much of a claim: anyone can make one in under a minute, and most
            of them are empty by the weekend. It was made by someone who had
            come up through service work, taught himself to code, and gone
            looking for the city&apos;s builders only to find them scattered
            across rooms that never met.
          </p>
          {/* The pixel mark sits here rather than beside "started as a Discord server", one paragraph up: that
              paragraph is short and follows TV and FM's, so the two would have stacked. */}
          <p className="relative">
            <Margin className="w-36 -rotate-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/follow/sprite-mark.webp" alt="" loading="lazy" className="w-full" />
            </Margin>
            The server was never the point. What mattered was that people kept
            turning up in it, and that it eventually grew enough to put on an
            event. That event is where it stopped being a chat room and became
            something community groups and partners wanted to build with.
          </p>
          <p>
            Six months later it was a nonprofit. Incorporating as a 501(c)(3)
            in March 2024 is what made the rest of it possible: grants it could
            actually accept, sponsorship it could hold properly, and{" "}
            <Link
              href="#team"
              className="text-gray-950 underline decoration-gray-400 decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
            >
              a board
            </Link>{" "}
            standing between the organization and any one person.
          </p>
          <p>
            <strong className="font-normal text-gray-950">
              The groups still run themselves.
            </strong>{" "}
            That was never the part that needed fixing. What DEVSA added was the
            connective tissue between them and the people looking for them, and what that comes to in practice is
            set out on{" "}
            <Link
              href="/buildingtogether"
              className="text-gray-950 underline decoration-gray-400 decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
            >
              Building Together
            </Link>
            .
          </p>
        </div>

        {/* The coworking room, which has nowhere else to be linked from. */}
        <div className="mt-14 max-w-3xl rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
          <p className="text-base leading-relaxed text-gray-600">
            For a while DEVSA kept a coworking room at Geekdom, open to the
            community and staffed by volunteers. It closed in September 2026.
            The page is still up because the people who gave it their time, and
            Geekdom for giving it the room, are worth keeping on the record.
          </p>
          <Link
            href="/coworking-space"
            className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900"
          >
            The coworking space
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}

/**
 * The record, for anyone who has to verify it.
 *
 * A grantmaker, a corporate match portal and a donor-advised fund all ask for
 * the same handful of fields before they will process anything, and until this
 * none of them were on the site. The 501(c)(3) claim appeared in eleven places
 * and was nowhere backed by a number anyone could check.
 *
 * Everything here is already public. The EIN is on the 990-N, which is marked
 * "Open to Public Inspection", and the whole record is in the IRS Tax Exempt
 * Organization Search. Publishing it is not disclosure, it is saving a program
 * officer a lookup.
 *
 * What is deliberately NOT here: the address of record, which is residential;
 * budget figures, which would need maintaining to stay honest; and any history
 * of who has or has not funded DEVSA. An earlier draft carried a paragraph on
 * where the money had come from and a line about the one grant application
 * DEVSA has made. Both were true and both were oversharing — a funding history
 * is something to answer when a funder asks, not something to lead with on a
 * public page.
 *
 * Built in FoundingFacts' shape — the same bordered row on white — because it
 * is the same kind of thing: facts to scan, not an argument to read.
 *
 * 509(a)(2) is stated rather than just "501(c)(3)" because the distinction is
 * load-bearing. It is the public-support test built on program service and
 * exempt-function income rather than on gifts and grants, which is a different
 * organization than a 509(a)(1) and a funder reading carefully will know it.
 */
const IRS_TEOS_URL =
  "https://apps.irs.gov/app/eos/details/?ein=992066455&name=DEVSA&city=San%20Antonio&state=TX&countryAbbr=US&dba=&type=CHARITIES,%20DETERMINATIONLETTERS,%20EPOSTCARD&orgTags=CHARITIES&orgTags=DETERMINATIONLETTERS&orgTags=EPOSTCARD"

export function TheRecord() {
  const facts: { label: string; value: string }[] = [
    { label: "Legal name", value: "DEVSA" },
    { label: "EIN", value: "99-2066455" },
    { label: "IRS status", value: "501(c)(3) public charity, 509(a)(2)" },
    { label: "Exemption effective", value: "March 12, 2024" },
    { label: "Fiscal year", value: "January 1 – December 31" },
    { label: "Contributions", value: "Tax-deductible under Section 170" },
    // The 990-N is a postcard: name, EIN, receipts under $50,000. Stated, not
    // posted — the filed copy carries the residential address of record, which
    // this section leaves out on purpose. The IRS link below lets a funder see it.
    { label: "Annual filing", value: "Form 990-N (e-Postcard), 2025" },
    { label: "Code of conduct", value: "Adopted October 12, 2026" },
  ]

  return (
    <section id="the-record" className="w-full scroll-mt-20 bg-white" data-bg-type="light">
      <div className="page-shell py-16 md:py-24">
        <div className="max-w-3xl">
          <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-gray-900 md:text-5xl lg:text-6xl xl:text-7xl">
            On the{" "}
            <span className="font-serif font-normal text-gray-500">Record</span>.
          </h2>
          {/* Who this is for (November 2026), replacing the "For funders" eyebrow. gray-500 on "Record", like every
              other heading: gray-400 measured about 2.5:1, under the 3:1 floor even at heading size. */}
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-600">
            For funders, partners and anyone doing diligence: the details a grant application or a matching-gift
            portal asks for, with a link to check them at the source.
          </p>
        </div>

        <dl className="mt-12 grid grid-cols-1 gap-x-10 gap-y-8 border-y border-gray-200 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm leading-snug text-gray-500">{fact.label}</dt>
              <dd className="mt-2 text-xl font-semibold leading-tight tracking-[-0.01em] text-gray-900">
                {/* Terms that must not break across lines ("509(a)(2)", "Section 170", "990-N … 2025") are kept
                    whole by turning their inner spaces and parentheses into a no-wrap run. */}
                {fact.value.split(/(509\(a\)\(2\)|Section 170|\(e-Postcard\), \d{4}|501\(c\)\(3\))/).map((part, i) =>
                  i % 2 ? (
                    <span key={i} className="whitespace-nowrap">
                      {part}
                    </span>
                  ) : (
                    part
                  )
                )}
              </dd>
            </div>
          ))}
        </dl>

        {/* IRS Tax Exempt Organization Search: the determination letter and every
            e-Postcard, from the source, so no one has to take this page's word for it.
            The IRS blocks automated requests, so this link was not machine-checked. */}
        <p className="mt-6 text-sm text-gray-500">
          <a
            href={IRS_TEOS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
          >
            Verify with the IRS
          </a>{" "}
          · <Link href="/code-of-conduct" className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900">Code of conduct</Link>
        </p>
        {/* The funder's ask as one quiet line, not a button row (November 2026): the page's close, just below,
            carries the page's only buttons. Donate is also always in the navbar; partnering is Building
            Together's, through its form. */}
        <p className="mt-3 text-sm text-gray-500">
          Ready to give?{" "}
          <Link
            href="/buildingtogether#donate"
            className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
          >
            Donate
          </Link>
          . Need something that&apos;s not here?{" "}
          <a
            href={`mailto:${FUNDER_CONTACT}`}
            className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"
          >
            {FUNDER_CONTACT}
          </a>
        </p>
      </div>
    </section>
  )
}
