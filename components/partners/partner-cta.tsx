"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { conferences, type Conference } from "@/data/conferences"
import { ConferenceMark } from "@/components/events/conference-mark"
import { getInvolvedHref } from "@/lib/get-involved"

/** DEVSA's four conferences, in the homepage rail's order: what a sponsor mainly buys. */
const CONFERENCE_ORDER = ["more-human-than-human", "the-model", "access-granted", "pysanantonio"]

/**
 * The worked example this block never had.
 *
 * It ran four bullets under "Ways We Partner" — "Collaborative workshops &
 * training series", "Co-branded conferences and events", "Programs reaching
 * 20+ tech communities", "Custom collaborations with local builders". A
 * capabilities list, which is the register /buildingtogether's How It Works
 * deliberately avoided: "said as a list of capabilities it would read as
 * marketing; said as one thing that happened, with the dates and the terms
 * attached, it is checkable". The one block on this site asking a company for
 * a partnership was showing them nothing that had happened.
 *
 * They were also redundant. The paragraph to the left already says workshops,
 * conferences and recurring activations, and the third bullet still said "20+"
 * against a Firestore count of twenty-three.
 *
 * SheBuilds is the right example for *this* audience, which is why it is here
 * and not in How It Works. That section speaks to community groups and its
 * example, Give-a-LOT, is in their shape — a local group ran a session and
 * DEVSA opened a door. This speaks to partners and sponsors, and SheBuilds is
 * in theirs: a global initiative needed a city's builders in a room, and DEVSA
 * was the community partner. One example per audience, rather than two in one
 * section diluting both.
 *
 * ## Which frame, and why not the other five
 *
 * Four of the six photographs from that day are unusable here, and only two
 * for reasons a person would guess:
 *
 *   · 8O8A0081 — a builder laughing at a laptop, and the best match for this
 *     heading. It is already /photos/lane-shebuilds.webp on the homepage.
 *   · 8O8A0023 and its monochrome twin — the room with the event slide in it.
 *     Already /hero/shebuilds.webp in the homepage marquee.
 *   · IMG_9314 — Laura at her laptop with the Lovable interface projected
 *     behind her, which documents the Anthropic and Stripe credits this
 *     paragraph claims. A phone frame among five from a camera, and it shows.
 *
 * So: 8O8A0032. Laura in conversation with an attendee, a builder at a laptop
 * behind them, the coffee house's chalkboard wall placing it where the copy
 * says it happened.
 *
 * A perceptual hash did not catch the 8O8A0081 collision — it scored 49/256
 * against the homepage crop, comfortably "different", because the two are
 * different crops of one frame. That is the third time in this repo a hash has
 * passed something an eye caught immediately. Check a candidate by looking at
 * what is already shipped, not by measuring it.
 *
 * One consequence worth being aware of rather than discovering: the earlier
 * crop had the event slide in it, legible, so the picture corroborated the
 * sentence beside it. It does not any more. The paragraph stands on its own,
 * with Laura's link the only thing in it a reader can follow.
 */
const SHE_BUILDS = {
  /* The filename carries the frame, because this asset has now been three
     different pictures: a 16:9 card header, a 0.95:1 crop with the event slide
     in it, and this one. The first two kept the same name, so the URL never
     changed and Next's image optimizer went on serving the bytes it had
     already cached — the page looked unchanged while the file on disk was
     correct, which is the second time that has happened in this repo.
  
     Carrying the frame id makes the rule self-enforcing: a different frame
     cannot keep this name. */
  photo: "/photos/shebuilds-8o8a0032.webp",
  photoWidth: 1300,
  photoHeight: 1529,
  /* No link on the name. It had one — the Luma page — from when SheBuilds had
     no evidence anywhere on this site and the claim needed somewhere to point.
     The photograph above replaced that: its slide names Lovable, Anthropic,
     the date, the city, Berry to Bean, Suitcase Coder and DEVSA, which
     corroborates the sentence better than a registration page for an event
     that has already happened. Sending a prospective partner off-site, to a
     closed signup, from the one block asking them to get in touch, is a cost
     with nothing left on the other side of it.

     Laura keeps her link, because that is a credit rather than a citation —
     the person who taught it, pointed at her own platform. */
  teacherUrl: "https://www.linkedin.com/in/lauraruizroehrs/",
} as const

/**
 * The partner ask, pointed at the same people every other block is.
 *
 * Partners want access to the active builders. The groups want to be found by
 * them. The builders want to find the groups, and the learners coming up
 * behind them. Those are three different asks with one object, and DEVSA is
 * the channel they meet on — so this block, MeetTheTeam and DonationCta all
 * name that object rather than each describing a different organization.
 *
 * `communityCount` is passed in rather than written here. This said "20+ tech
 * communities" while Firestore held twenty-three, which is the same hardcoded
 * count that let the footer publish nine of them.
 */
export function PartnerCta({
  communityCount,
}: {
  communityCount?: number
}) {
  const conferenceList = CONFERENCE_ORDER.map((k) => conferences.find((c) => c.key === k)).filter((c): c is Conference => !!c)
  return (
    // Rebuilt November 2026, one screen from lg: the pitch, one line of proof and one button on the left, the
    // SheBuilds photograph on the right. The partner logos that sat under both moved to Work With Us. It was two
    // paragraphs, a tab switch between two examples (each a paragraph), two buttons and the logos, about 1,100px.
    // The examples are one line now, SheBuilds and the SA Startup + Tech Week tech track named together.
    <section
      id="partner"
      className="flex scroll-mt-20 flex-col justify-center bg-black py-16 sm:py-20 lg:min-h-[calc(100svh-48px)] lg:py-10"
      data-bg-type="dark"
    >
      <div className="page-shell w-full">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div>
            <h2 className="font-sans text-white leading-[0.95] text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[-0.03em]">
              {/* "Back", not "Reach" (November 2026): partners support people; they don't buy access to them (sell
                  naming, never people). It matches the hero's "the partners who back them". */}
              <span className="block">Back the People</span>
              <span className="block text-white/50 font-serif font-normal">Doing the Work.</span>
            </h2>
            {/* For tech companies' community and developer-relations teams (Jesse, November 2026): the pitch is
                the room their tools land in, the proof is one line of what has happened (a list of the companies was tried and taken out, Jesse), and the ask
                is a pop-up or an activation. The in-kind partner logos moved down to Work With Us. */}
            <p className="mt-6 max-w-xl text-pretty text-lg md:text-xl text-white/75 leading-[1.45] font-light">
              Bring your tools into the room. DEVSA builds the pop-up, workshop or conference activation around them,{" "}
              <strong className="font-semibold text-white">co-designed with you</strong>, for the engineers, analysts,
              designers and students across {communityCount ? `${communityCount} ` : ""}community groups.
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
              Like <strong className="font-semibold text-white">SheBuilds</strong> with Lovable on International
              Women&apos;s Day, taught by{" "}
              <a
                href={SHE_BUILDS.teacherUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
              >
                Laura Ruiz-Roehrs
              </a>
              , and the tech track DEVSA ran for <strong className="font-semibold text-white">SA Startup + Tech Week</strong>.
            </p>
            {/* To the Work With Us form with the way chosen: nothing links to /sponsor (Jesse, November 2026). */}
            <Link
              href={getInvolvedHref("partner", "popup")}
              className="group mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
            >
              Sponsor a pop-up
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* The SheBuilds photograph, kept (Jesse). Height follows the window so the section fits one screen. */}
          <figure className="relative aspect-4/5 overflow-hidden rounded-2xl border border-white/10 bg-black lg:aspect-auto lg:h-[min(calc(100svh-380px),30rem)]">
            <Image
              src={SHE_BUILDS.photo}
              alt="Laura Ruiz-Roehrs in conversation with an attendee at SheBuilds, a builder working at a laptop behind them"
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-cover object-[center_30%]"
            />
          </figure>
        </div>

        {/* The conferences under the pitch (November 2026): the page aimed at tech companies named them only as
            "conference activation". Their four marks, as the homepage rail sets them, and the one ask. */}
        <div className="mt-10 border-t border-white/10 pt-6">
          <ul className="flex flex-col divide-y divide-white/10 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:divide-y-0">
            {conferenceList.map((c) => (
              <li key={c.key} className="py-3 lg:py-0">
                <Link href={c.href ?? "/events"} className="block w-fit rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00b2a9]">
                  <ConferenceMark conference={c} size="card" />
                </Link>
              </li>
            ))}
            <li className="pt-4 lg:pt-0">
              <Link href={getInvolvedHref("partner", "conference")} className="group inline-flex items-center gap-2 text-sm font-semibold leading-snug text-white">
                <span className="underline decoration-white/30 underline-offset-4 group-hover:decoration-white">
                  Sponsor the
                  <br />
                  2027 conferences
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
