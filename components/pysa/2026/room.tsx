import { ConferenceGallery, type GalleryPhoto } from "@/components/events/conference-gallery"

/**
 * The room, after the schedule: PySanAntonio 2026 at Geekdom, as The Model's page does it (TheModelRoom), so
 * the conference pages that have photographs end on them the same way. Photos from Jesse, December 2026.
 *
 * Alt text says only what is plainly in each frame. It names no one and ties no photo to a session, because a
 * photo's subject is confirmed before it is asserted. Name a speaker only once someone who was there says who
 * it is (one slide shows a speaker's name card; that is not confirmation of who is at the podium).
 *
 * Six photos, four landscape and two portrait. On desktop, a three-column grid: the room photo leads at full
 * width, then two even rows, each a landscape (two columns at 3:2) beside a portrait (3:4), sides alternating,
 * then the other wide view of the room closes it at full width. Rendered by ConferenceGallery, shared with
 * Access Granted.
 */

const PHOTOS: GalleryPhoto[] = [
  // The room photo that used to stand alone above the schedule (data/conferences.ts keeps it for the cards
  // elsewhere); it leads, and the other full-width view closes the grid.
  { src: "/conferences/pysanantonio-room.webp", shape: "lead", alt: "The PySanAntonio room at Geekdom: a speaker presenting at the screen with the audience at long tables, laptops open" },
  { src: "/conferences/pysanantonio/img-0450.webp", shape: "wide", alt: "A speaker at the podium beside a screen showing the talk's title card, at PySanAntonio" },
  { src: "/conferences/pysanantonio/4w1a6910.webp", shape: "tall", alt: "An attendee seated at a table, the room behind, at PySanAntonio" },
  { src: "/conferences/pysanantonio/4w1a6949.webp", shape: "tall", alt: "A speaker with a microphone on stage at PySanAntonio" },
  { src: "/conferences/pysanantonio/img-0456.webp", shape: "wide", alt: "A speaker at the podium with a laptop, a slide on the screen beside them, at PySanAntonio" },
  { src: "/conferences/pysanantonio/img-0449.webp", shape: "lead", alt: "A speaker at the podium beside the slides on screen, the audience at long tables, at PySanAntonio" },
]

export function PysaRoom() {
  return <ConferenceGallery photos={PHOTOS} />
}
