import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

/**
 * The About page's close (November 2026): the answer to its own story. The origin prose has the founder going
 * looking for the city's builders "only to find them scattered across rooms that never met"; this says that is no
 * longer true, and points to the two places the rooms meet now: the calendar and the Discord.
 *
 * Over /hero/sastw-room-tables.webp (Jesse's choice, November 2026: a full room at tables), black and white, on
 * the right half like the About hero's. It replaced sastw-listening.webp, community-close.webp (the homepage's
 * Events tile) and IMG_4048. The same frame is in The Model 2026's room gallery. The
 * funder's asks (Donate, Partner) stay in On the Record, just above: this is for everyone else.
 */
export function AboutClose() {
  return (
    <section className="relative flex flex-col justify-center overflow-hidden bg-neutral-950 md:min-h-[70svh]" data-bg-type="dark">
      {/* The photograph on the right half, fading into the black on its left edge, as the About hero sets its own:
          the page opens and closes the same way. A portrait frame, so a column suits it; across the full width,
          cover cropped it to a band of faces under the headline. No photograph on phones. */}
      <div aria-hidden className="absolute inset-y-0 right-0 hidden w-[55%] md:block lg:w-[46%]">
        <Image src="/hero/sastw-room-tables.webp" alt="" fill sizes="50vw" className="object-cover object-[center_55%] grayscale" />
        <div className="absolute inset-y-0 left-0 w-2/5 bg-linear-to-r from-neutral-950 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-neutral-950" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-black/40 md:hidden" />
      <div className="page-shell relative w-full py-24 md:py-32">
        <div className="max-w-xl">
          <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl">
            The Rooms <span className="font-serif font-normal text-white/70">Meet Now</span>.
          </h2>
          <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-white/80 md:text-xl">
            Find the one for what you&apos;re into, and the people already in it.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/events"
              className="group inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
            >
              Community Calendar
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <a
              href="/discord"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
            >
              Join the Discord
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
