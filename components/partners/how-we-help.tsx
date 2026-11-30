import Image from "next/image"
import Link from "next/link"

/**
 * How DEVSA actually helps a community group put something on.
 *
 * ## The gap this fills
 *
 * The hero states the problem and the limit: twenty-three groups with no
 * shared room, and "DEVSA was built to close that gap, and nothing more than
 * that." (That copy was its own WhyDevsa section until it was promoted — it is
 * a premise, which is what a hero needs to be.) PartnerCta, below, offers to "build programs with the ecosystem".
 * Both are true and both are abstract — one is a mission statement, the other a
 * category list. Nowhere did this site say what DEVSA actually *does* for a
 * group that wants to run something, and nowhere did it show a single instance
 * of it having happened.
 *
 * The three things it does are specific: it finds the room, through partners
 * who have one; it finds the people who can teach, through the network; and it
 * gives a group access to that network — the active learners and frontline
 * people in the industries that drive the city. None of that was written down
 * anywhere on the site.
 *
 * The third one said "The audience … from the calendar", which undersold it in
 * two directions. The calendar is a mechanism, not the thing of value, and
 * "audience" is the word a sales funnel uses. DEVSA is not a lead generator for
 * anyone's business; the only funnel it runs points active learners at the
 * specialty group that matches what they are into. What a group actually gets
 * is access to a community of builders — which is also why partners are here,
 * since DEVSA reaches those industries through frontline employees rather than
 * at the executive level the partners already occupy.
 *
 * ## Why one example rather than three bullets
 *
 * Give-a-LOT is the whole model in one afternoon, and it is documented rather
 * than characterised: the facts, the dates and the two halves below are from
 * lib/give-a-lot.ts in the next-sasw repo, which carried the activation during
 * Startup + Tech Week. learnOPENtech ran it. LaunchSA, a DEVSA partner, housed
 * it. DEVSA put it on the calendar.
 *
 * Said as a list of capabilities it would read as marketing. Said as one thing
 * that happened, with the dates and the terms attached, it is checkable — and
 * the sentence that matters most is the one admitting DEVSA did not run it.
 */
const GIVE_A_LOT = {
  lockup: "/give-a-lot/lockup.svg",
  lockupWidth: 630,
  lockupHeight: 230,
  fullName: "Give-a-LOT Computer Donation Drive",
  /* Its own asset, not a borrowed one.
  
     This was /hero/sastw-workshop.webp — the same file as frame 14 of the
     homepage marquee, so the one photograph illustrating DEVSA's worked
     example was also scrolling past on the front page. Pointing a second
     surface at /hero/ is what caused it, so this lives beside the lockup it
     is captioned with instead, where nothing else will reach for it.
  
     4W1A7028, after two other frames from the same shoot were tried and
     rejected for the same reason. The caption's claim is that everyone who
     sat through the session left with a working machine, so the frame has to
     show somebody being helped at a machine rather than somebody presenting.
  
     4W1A7065 showed exactly that and could not be used: the camera original
     clips the top of the head of the woman in the pink sweater at the back of
     the room, and nothing recovers what the sensor never caught. Cropping her
     out was tried and is worse — it throws away a third of the room to hide a
     mistake. This frame has the same moment with every head whole and room
     above them.
  
     Cropped only at the top, where the wall is empty. That leaves 1366x1408,
     which is 0.97:1 — near enough to the card's own shape that object-cover
     fills it with almost nothing lost on any edge. */
  /* The filename carries the frame, deliberately.
  
     This asset was replaced three times while the right photograph was being
     found, and each time it kept the name session.webp — so the URL never
     changed, and Next's image optimizer and the browser both went on serving
     the first bytes they had cached. The page looked unchanged while the file
     on disk was correct, which is a confusing failure to debug.
  
     Renaming on a content change is the fix: a new URL misses every cache by
     construction. If this frame is ever swapped again, rename it again. */
  photo: "/give-a-lot/learnopentech-session.webp",
  photoWidth: 1400,
  photoHeight: 1443,
  /* The drive dates, the session time and the venue used to sit here, feeding a
     facts strip under the caption. Every one of them was already on the page:
     the venue in "The room" above, the four days of drop-offs and the afternoon
     on Linux in the caption itself. Said twice it read as an event listing, and
     for an afternoon that has already run, exact times date the section rather
     than evidence it. Removed rather than left set-but-unread, which is the
     state that rots — they are all in lib/give-a-lot.ts in next-sasw if the
     strip is ever wanted back. */
} as const

/**
 * What DEVSA brings, in the order a group needs it, one line each (rebuilt November 2026). They were three
 * paragraphs; the long forms are kept in git. Two notes from them still hold: "the room" is the relationship with a
 * partner that has one, not exclusivity (a group can book the Central Library itself), and "the builders" is access
 * to a community, never an audience to sell to.
 */
const ROLES = [
  { label: "The room", body: "From a partner DEVSA already works with, so the ask arrives warm." },
  { label: "Someone who can teach", body: "From the people DEVSA knows across the groups.", link: { href: "/give-a-talk", text: "Give a talk" } },
  {
    label: "The builders",
    body: "The learners and the people working in the industries that drive this city, from student orgs to professionals.",
  },
] as const

/**
 * Three Things Every Room Needs (rebuilt November 2026, one screen from lg). It was titled "We Don't Run Your Event.
 * We Make It Possible.", which repeated the hero one section up; the title now says what a group gets. It had two intro paragraphs, three role
 * paragraphs, the Give-a-LOT lockup with its own paragraph, and the photograph beside all of it, which read as busy
 * once the sections around it were simplified. The message and the photograph stay; the words are fewer:
 *
 *   left   the title, one line of premise, the three things as a numbered list, the organizer tools in one line
 *   right  the photograph, with the worked example on it: the Give-a-LOT lockup and who did what
 *
 * Volunteering was pulled from this section earlier and stays out until there is somewhere for a reader to land and
 * the partners' own words for what they want (see git history).
 */
export function HowWeHelp() {
  return (
    <section className="flex w-full flex-col justify-center bg-neutral-950 py-16 sm:py-20 lg:min-h-[calc(100svh-48px)] lg:py-8" data-bg-type="dark">
      <div className="page-shell w-full">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 className="max-w-3xl text-balance font-sans text-white leading-[0.95] text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[-0.03em]">
              Three Things <span className="font-serif font-normal text-white/50">Every Room Needs</span>.
            </h2>
            <p className="mt-5 max-w-xl text-pretty text-lg font-light leading-[1.45] text-white/70">
              Most groups here have their own people and their own subject. What they need is the room, someone to
              teach and the people to fill it:
            </p>

            <ol className="mt-5 max-w-xl border-t border-white/10">
              {ROLES.map((role, i) => (
                <li key={role.label} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2 border-b border-white/10 py-2.5">
                  <span aria-hidden className="pt-0.5 text-sm font-semibold tabular-nums text-white/50">0{i + 1}</span>
                  <span>
                    <span className="block text-base font-semibold text-white md:text-lg">{role.label}</span>
                    <span className="block text-sm leading-snug text-white/65">
                      {role.body}
                      {/* The speakers' way in (November 2026): "someone who can teach" had no link on this page. */}
                      {"link" in role && role.link && (
                        <>
                          {" "}
                          <Link href={role.link.href} className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                            {role.link.text}
                          </Link>
                        </>
                      )}
                    </span>
                  </span>
                </li>
              ))}
            </ol>

            {/* What the organizer portal does, plainly: every one of these runs today. */}
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/65">
              And for the night itself: RSVPs, a waitlist, check-in, a poster and a reminder the day before.{" "}
              <Link href="/organizers" className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                For organizers
              </Link>
            </p>
          </div>

          {/* The photograph, with the worked example set on it: the partner's own hand-lettered lockup (placed, not
              restyled; the name is theirs) and the line that admits DEVSA did not run it. Height follows the window
              so the section fits one screen. */}
          <figure className="relative aspect-4/5 overflow-hidden rounded-2xl border border-white/10 bg-black lg:aspect-auto lg:h-[min(calc(100svh-200px),40rem)]">
            <Image
              src={GIVE_A_LOT.photo}
              alt="Attendees at laptops during a learnOPENtech session at LaunchSA, one leaning in to help another, at the Give-a-LOT drive"
              fill
              sizes="(max-width: 1024px) 100vw, 620px"
              className="object-cover"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/70 to-transparent px-5 pb-5 pt-24 md:px-6 md:pb-6">
              <Image
                src={GIVE_A_LOT.lockup}
                alt={GIVE_A_LOT.fullName}
                width={GIVE_A_LOT.lockupWidth}
                height={GIVE_A_LOT.lockupHeight}
                unoptimized
                className="h-auto w-full max-w-[10rem]"
              />
              <span className="mt-3 block max-w-md text-sm leading-snug text-white/85">
                All three, on one afternoon. learnOPENtech ran it, LaunchSA housed it, DEVSA put it on the calendar,
                and everyone who sat through the session left with a working machine.
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
