import { ConferenceGallery, type GalleryPhoto } from "@/components/events/conference-gallery"

/**
 * The room, after the schedule: More Human Than Human's first edition at Geekdom, February 28, 2026, from the
 * event photographer's highlights (morehumanthanhuman.zip, December 2026). Rendered by ConferenceGallery, shared
 * with The Model, PySanAntonio and Access Granted.
 *
 * A mix, as asked: the full room applauding opens it, speakers and attendees in between, and the room closes it, and an attendee asking a question. Color
 * frames only (the set mixes in black and white), so the grid reads as one. Alt text says only what is plainly
 * in each frame and names no one.
 *
 * Layout: a crowd shot at full width, three rows of a landscape beside a portrait (sides alternating), and a
 * crowd shot closing at full width.
 */
const DIR = "/conferences/more-human"
const PHOTOS: GalleryPhoto[] = [
  { src: `${DIR}/0p3a9665.webp`, shape: "lead", alt: "The full room at More Human Than Human, attendees at tables and applauding" },
  { src: `${DIR}/0p3a9723.webp`, shape: "wide", alt: "A speaker gesturing mid-talk at the front of the room, an attendee in the foreground" },
  { src: `${DIR}/0p3a9782.webp`, shape: "tall", alt: "Attendees at a table listening to a talk, one gesturing, at More Human Than Human" },
  { src: `${DIR}/0p3a9577.webp`, shape: "tall", alt: "A speaker addressing the room at More Human Than Human" },
  { src: `${DIR}/0p3a9606.webp`, shape: "wide", alt: "Attendees at tables with laptops open, listening to a talk at More Human Than Human" },
  { src: `${DIR}/0p3a9635.webp`, shape: "wide", alt: "An attendee asking a question from their seat at More Human Than Human" },
  { src: `${DIR}/0p3a9628.webp`, shape: "tall", alt: "An attendee in profile watching a talk, the screen behind, at More Human Than Human" },
  { src: `${DIR}/0p3a9687.webp`, shape: "lead", alt: "Attendees at tables by Geekdom's kitchen during a talk at More Human Than Human" },
]

export function MoreHumanRoom() {
  return <ConferenceGallery photos={PHOTOS} />
}
