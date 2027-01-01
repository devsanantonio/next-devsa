import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { MODEL_INK, MODEL_LAVENDER, MODEL_NEXT, MODEL_ORGANIZERS } from "@/data/the-model/2026"
import { ModelLabel, ModelWordmark } from "@/components/brand/the-model"
import { ClaudeMascotField, ClaudeMascotRow } from "./claude-mascots"

/**
 * What The Model is — not what it is called, or when it ran.
 *
 * The copy here is held to what the activation's own material says. Two
 * inventions came out of it: it was labeled DEVSA's flagship conference,
 * which it is not, and the body described designers and filmmakers "making the
 * culture", a phrase that appears nowhere in the brand's own writing. Both
 * were mine. What is left is the organizers' framing — creators, creatives,
 * founders and builders in one room — and the one true claim of standing,
 * which is that no other DEVSA conference is built that way.
 *
 * This section used to be a masthead: the name set huge, the two-line tagline
 * under it, then the date, the time and the room. Every one of those is on
 * screen in the preview reel directly below, in the brand's own motion and
 * typography, so the page opened by saying the same six things twice and the
 * second telling was the weaker one.
 *
 * So it does the job the reel cannot. A reel announces; it has eighty seconds
 * and it spends them on the name, the hook and the logistics. What it never
 * gets to is the premise — why this room exists when DEVSA already runs three
 * others, and who is in it who would not be at the other three. That is the
 * only thing worth putting above a video that handles the rest.
 *
 * The h1 is the mark and nothing else. The vibe line sat inside it for a while,
 * set at the same weight as the wordmark, which gave the page two display
 * objects of equal force and no first place for the eye to land. It does more
 * work as the lead paragraph.
 *
 * The positioning sentence above it is deliberately parallel to More Human Than
 * Human's. The two are DEVSA's pair of AI conferences — this one for creators,
 * creatives, founders and builders, that one for developers and engineers
 * building software factories and agent harnesses — and somebody landing on either page should be
 * able to tell within a line which of the two they came for.
 *
 * Date, time and venue sit in the stat row under this hero (TheModelFacts),
 * read from data/the-model/2026.ts and data/conferences.ts rather than typed
 * here: a line that has to be updated in three places when an edition moves is
 * a line that will be wrong in two of them. The preview reel that used to carry
 * them is gone.
 *
 * The hero fills the screen under the navbar, capped so a tall monitor doesn't get acres of ground. Its ground
 * was the room's photo (2026-11-01); since December 2026 it is the pixel Claude Code mascot in lavender
 * (claude-mascots.tsx), the same character The Model's own site uses, and the room photo lives in the gallery
 * further down the page. On phones the mascots follow the copy instead of sitting behind it.
 */

export function TheModelHero() {
  return (
    <section
      className="relative isolate overflow-hidden md:flex md:min-h-[calc(100svh-7rem)] md:items-center"
      style={{ backgroundColor: MODEL_INK }}
      data-bg-type="dark"
    >
      <ClaudeMascotField />
      {/* Centered, not pinned to the bottom (December 2026): with the photo gone there is no ground to sit on,
          and on a tall screen the copy sank and left a gap under the back link. Equal padding top and bottom so
          the copy's middle is the section's middle, which is where the mascots are centered too. The hero
          fills the screen under the navbar and back link (7rem), so the afternoon starts below the fold on every
          screen, as on the other conference pages (December 2026). */}
      <div className="page-shell w-full pt-10 pb-6 md:py-16">
        <div className="max-w-3xl">
          {/* The mark alone in the heading. The vibe line used to sit inside
              the h1 beside it, set at text-4xl font-black — a second display
              object the same weight as the wordmark, so the two competed and
              the eye had nowhere to land first. It reads better as the lead
              paragraph it always was. */}
          {/* mt-5 because the eyebrow used to hold this off the back link.
              With it gone the selection block's top edge sat about 20px under
              "Community Calendar", which is tighter than the gap the other
              conference mastheads open with. */}
          <h1>
            <ModelWordmark className="block text-5xl md:text-6xl lg:text-7xl leading-[0.95]" />
          </h1>

          {/* Who the room is for, then what the room is like — the same two
              moves More Human Than Human's masthead makes, because the two are
              now a pair and a reader landing on either should be able to tell
              which one they want. That one names engineering, security and the
              people leading the change; this one names the other half.

              Rewritten in December 2026 to say plainly what the old line
              ("Cool vibes, great company, and a room full of people showing
              each other what comes next — the work itself, not a description
              of it") meant: people show what they made, not slides about it.
              That idea was the organizers' own and is kept. The lavender rule
              beside it went at the same time. */}
          <p className="mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-white/80 md:text-xl">
            DEVSA&apos;s AI conference for creators, founders and builders. An
            afternoon of people showing what they&apos;ve made with AI: the work
            itself, on screen, not slides about it.
          </p>
          <p className="mt-5 text-pretty text-lg font-semibold leading-relaxed text-white md:text-xl">{MODEL_NEXT}</p>

          {/* The coalition, as marks. Access Granted and PySanAntonio have both
              carried their organizers as logos all along; this page was the one
              rendering names, on a mistaken claim that the artwork was not
              available. All three are live partner records. */}
          <div className="mt-10">
            {/* By edition: these are the partners who helped power the first one.
                The Model isn't theirs alone, and the next edition is open to others. */}
            <ModelLabel>First edition, powered by</ModelLabel>
            <ul className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-5">
              {MODEL_ORGANIZERS.map((org) => (
                <li key={org.name}>
                <Link href={org.href} className="block opacity-80 transition-opacity duration-200 hover:opacity-100">
                  <Image
                    src={org.logo}
                    alt={org.name}
                    width={240}
                    height={80}
                    unoptimized
                    className={`${org.heightClass} w-auto object-contain`}
                  />
                </Link>
                </li>
              ))}
            </ul>
            {/* The single action, a button as on the other conference heroes (December 2026). */}
            <Link
              href="/buildingtogether#get-involved"
              className="group mt-10 inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-opacity duration-200 hover:opacity-90"
              style={{ backgroundColor: MODEL_LAVENDER, color: MODEL_INK }}
            >
              Partner on the next one
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
      <ClaudeMascotRow />
    </section>
  )
}
