import { ConferenceGallery, type GalleryPhoto } from "@/components/events/conference-gallery"

/**
 * The room, after the schedule: Access Granted 2026 at Geekdom, as PySanAntonio's page ends (ConferenceGallery).
 * Photos and phone video from Jesse, December 2026. The lockpicking village is a still taken from a video
 * (a handheld pan, so a still from the steady moment reads better than a loop). Two other stills, a speaker on
 * stage from each of two videos, came out at Jesse's request.
 *
 * The room photo leads; it is also the homepage's closing photo (public/photos/access-granted-keynote.webp) and used to
 * stand alone above the schedule. The podium frame features UTSA CyberJedis, the student org, which Jesse
 * confirmed: student leaders on stage are worth showing. Alt text names the org, not the person.
 *
 * Layout: two even rows, a landscape beside a portrait, sides alternating.
 */
const PHOTOS: GalleryPhoto[] = [
  { src: "/photos/access-granted-keynote.webp", shape: "wide", alt: "The keynote at Access Granted: a speaker on stage, the room full of attendees at tables" },
  { src: "/conferences/access-granted/img-1640.webp", shape: "tall", alt: "A speaker from UTSA CyberJedis at the podium, the talk's closing slide on screen, at Access Granted" },
  { src: "/conferences/access-granted/img-0390.webp", shape: "tall", alt: "The lockpicking village at Access Granted: people at a long table covered in padlocks and picks" },
  { src: "/conferences/access-granted/img-1639.webp", shape: "wide", alt: "Two people on stage at Access Granted, one reading from a phone into a microphone, one at the podium laptop" },
]

export function AccessGrantedRoom() {
  return <ConferenceGallery photos={PHOTOS} />
}
