import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { countInWords } from "@/lib/count-words"
import { logoOnLight, logoSrcOnLight } from "@/lib/logo-invert"

/**
 * For student leaders (November 2026): the first audience on the Community Roundtable's "Why tonight" slide, and
 * the one this page had left out. Its promise is continuity: officers graduate every year, and the group's place
 * on the calendar and in the directory carries over, so the next officers don't start from nothing. And student
 * orgs share the bill with the community groups, not just a seat in the audience.
 *
 * The proof is DEVSA's own record: RowdyHacks, ACM-UTSA's hackathon, was the community spotlight on DEVSA TV's
 * first episode (per its run of show), and the first student org DEVSA spotlighted at its own event, More Human
 * Than Human, where Alekzander Brysch (RowdyHacks president, ACM-UTSA VP) presented it (Jesse). Jesse has more photographs of student leaders to swap in.
 */
export function StudentLeaders({ orgs = [] }: { orgs?: { id: string; name: string; logo: string }[] }) {
  return (
    // One screen from lg (November 2026): the two photographs share a height that follows the window; at fixed
    // aspect ratios they made the section about 920px tall.
    <section className="flex w-full flex-col justify-center bg-white py-16 sm:py-20 lg:min-h-[calc(100svh-48px)] lg:py-8" data-bg-type="light">
      <div className="page-shell grid w-full gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
        <div>
          {/* "On the Stage", not "On the Bill" (Jesse, November 2026): "the bill" is lineup language that reads as
              paying one, and the photograph is a student on a stage. One paragraph: continuity, the stage, the proof. */}
          <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-gray-900 md:text-5xl lg:text-6xl">
            Student Orgs, <span className="font-serif font-normal text-gray-500">on the Stage</span>.
          </h2>
          <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-gray-600">
            Officers graduate every year. A student org&apos;s page and its place on the calendar carry over, so the next
            officers start with DEVSA already in their corner. And student orgs don&apos;t just fill seats; they take
            the stage. At More Human Than Human, <strong className="font-semibold text-gray-900">RowdyHacks</strong>{" "}
            became the first student org DEVSA spotlighted at its own event, and the community spotlight on the first
            episode of{" "}
            <Link href="/tv" className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
              DEVSA TV
            </Link>
            .
          </p>
          {/* The student orgs on the calendar today, read from the type set in the admin (kind: "student"), so a new
              one appears here the moment it is marked. They stay in the directory's one wall too, on purpose. */}
          {orgs.length > 0 && (
            <div className="mt-6 border-t border-gray-200 pt-5">
              <p className="text-base font-semibold text-gray-900">
                {countInWords(orgs.length)} student orgs on the calendar today
              </p>
              <ul className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
                {orgs.map((o) => (
                  <li key={o.id}>
                    <Link href={`/buildingtogether/${o.id}`} title={o.name} className="block transition-opacity hover:opacity-70">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={logoSrcOnLight({ ...o, type: "community" }, o.logo)}
                        alt={o.name}
                        loading="lazy"
                        className={`h-11 w-auto max-w-28 object-contain ${logoOnLight({ ...o, type: "community" })}`}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Link
            href="/organizers"
            className="group mt-6 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-gray-800"
          >
            Bring your student org
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* The spotlight alone (Jesse took out the first-UTSA-event frame, November 2026), its height following the
              window and its crop held right so the RowdyHacks screen stays in it: that screen is the proof. */}
        <div className="lg:h-[min(calc(100svh-200px),34rem)]">
          {/* DEVSA's first student-org spotlight at one of its own events (Jesse, November 2026): Alekzander Brysch
              presenting RowdyHacks and RowdyCyberCon at More Human Than Human, their logos on the screen beside him.
              From ~/Downloads/zander.JPG, re-encoded with its metadata stripped. It replaced the SA Startup + Tech Week
              stage frame, which the homepage hero already carries. */}
          <figure className="relative aspect-3/2 overflow-hidden rounded-2xl bg-gray-100 lg:aspect-auto lg:h-full">
            <Image
              src="/photos/zander-mhth.webp"
              alt="Alekzander Brysch presenting RowdyHacks and RowdyCyberCon at More Human Than Human, their logos on the screen"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover object-[100%_45%] grayscale"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-4 pb-3 pt-12 text-sm leading-snug text-white">
              <span className="font-semibold">Alekzander Brysch, RowdyHacks president and ACM-UTSA VP</span>
              <span className="block text-white/80">At More Human Than Human: DEVSA&apos;s first student-org spotlight</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
