import { ModelLabel } from "@/components/brand/the-model"
import { ConferenceGallery, type GalleryPhoto } from "@/components/events/conference-gallery"

/**
 * The room, after the schedule: what "people showing what they've made" looked like at the first edition.
 * Rendered by ConferenceGallery (December 2026), shared with PySanAntonio and Access Granted, so the three
 * conference pages end the same way; it keeps The Model's own lavender "//" label.
 *
 * Alt text says only what is plainly in each frame. It names no one and ties no slide to a session, because a
 * photo's subject is confirmed with the organizers before it is asserted (an earlier caption on this site got
 * that wrong). Name a speaker here only once someone who was there says who it is.
 *
 * Eight photos, two landscape and six portrait: the room photo that used to be the hero's ground leads at full
 * width, two rows of three portraits follow, and the stage between its two screens closes at full width.
 */
const PHOTOS: GalleryPhoto[] = [
  { src: "/conferences/the-model-room.webp", shape: "lead", alt: "Three panelists on stage at The Model, microphones in hand, in front of the event's lighting rig" },
  { src: "/hero/sastw-room-tables.webp", shape: "portrait", alt: "Attendees seated at tables, some with laptops open, at The Model" },
  { src: "/hero/sastw-stage-wide.webp", shape: "portrait", alt: "Attendees listening from their seats at The Model" },
  { src: "/hero/sastw-shared-stories.webp", shape: "portrait", alt: "A speaker with a microphone beside a screen reading “Shared stories” at The Model" },
  { src: "/hero/sastw-the-reading.webp", shape: "portrait", alt: "A speaker with a microphone on stage at The Model" },
  { src: "/hero/sastw-lounge.webp", shape: "portrait", alt: "A speaker at the podium, a laptop screen shown on the display beside the stage, at The Model" },
  { src: "/conferences/the-model/speaker-slides.webp", shape: "portrait", alt: "A speaker at the podium beside the slides on screen at The Model" },
  { src: "/conferences/the-model/stage-wide.webp", shape: "lead", alt: "A speaker on stage at The Model, between two screens" },
]

export function TheModelRoom() {
  return <ConferenceGallery photos={PHOTOS} label={<ModelLabel>The room, 2026</ModelLabel>} />
}
