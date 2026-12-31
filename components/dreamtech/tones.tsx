import Image from "next/image"
import type { DreamTechPerson } from "@/data/dreamtech/schedule-2027"

/** DreamTech's type and color, shared by the schedule on /events/dreamtech and its cards in the community calendar. */
export const display = "font-(family-name:--font-montserrat) font-black uppercase tracking-[-0.03em]"

/** Ink on each color, measured: #14141e on gold 10:1 and on red 4.6:1; white on blue 4.9:1. `text` is the color as type
 *  on the page's dark ground. */
export type Tone = { fill: string; text: string; hover: string; rsvp: string; edge: string }
const GOLD: Tone = { fill: "bg-[#fbb731] text-[#14141e]", text: "text-[#fbb731]", hover: "hover:bg-[#fbb731] hover:text-[#14141e]", rsvp: "group-hover:bg-[#fbb731] group-hover:text-[#14141e]", edge: "hover:shadow-[inset_6px_0_0_#fbb731]" }
const RED: Tone = { fill: "bg-[#ee3e2e] text-[#14141e]", text: "text-[#ff6a5c]", hover: "hover:bg-[#ee3e2e] hover:text-[#14141e]", rsvp: "group-hover:bg-[#ee3e2e] group-hover:text-[#14141e]", edge: "hover:shadow-[inset_6px_0_0_#ee3e2e]" }
const BLUE: Tone = { fill: "bg-[#0076c6] text-white", text: "text-[#5ab0ea]", hover: "hover:bg-[#0076c6] hover:text-white", rsvp: "group-hover:bg-[#0076c6] group-hover:text-white", edge: "hover:shadow-[inset_6px_0_0_#0076c6]" }
/** The days take turns with these, in order. */
export const TONES = [GOLD, RED, BLUE]

const initials = (name: string) => name.replace(/^Dr\. /, "").split(" ").map((w) => w[0]).join("").slice(0, 2)

/** A speaker on a square of the day's color, or their initials when there is no photo. */
export function Face({ person, tone, className = "size-20 md:size-24" }: { person: DreamTechPerson; tone: Tone; className?: string }) {
  return (
    <span className={`relative block flex-none overflow-hidden rounded-lg ${className} ${tone.fill}`}>
      {person.photo ? (
        <Image src={`/dreamtech/faces/${person.photo}.webp`} alt="" fill sizes="96px" className="object-cover" />
      ) : (
        <span aria-hidden className={`${display} flex size-full items-center justify-center text-3xl`}>{initials(person.name)}</span>
      )}
    </span>
  )
}
