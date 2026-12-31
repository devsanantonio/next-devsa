import { ImageResponse } from "next/og"
import { NextRequest } from "next/server"
import { dreamtechSession } from "@/data/dreamtech/schedule-2027"
import { dreamtechEventImage } from "@/lib/og-dreamtech"
import { eventHosts, eventPlace, eventWhenParts, getEventBySlug } from "@/lib/og-event"
import { EventSocial, socialAssets } from "@/lib/og-event-social"
import { stickerFonts } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * The event as a 1080x1350 image (Instagram's 4:5 feed size, uncropped on
 * LinkedIn and Facebook) for people to post or text, from the Image menu on
 * the event page and the Share button on the calendar cards. The link card at
 * /api/og/event/[slug] is the preview a pasted URL gets; this is the file
 * someone sends.
 *
 * Drawn by EventSocial (lib/og-event-social.tsx), in the share cards' look: the
 * dark ground and pixel stickers with a white die-cut edge, no three-colour bar
 * across the top (Jesse, December 2026: a graphic posted to a feed starts on the
 * stickers).
 *
 * The hosts lead. Their logos are the stickers, large, on dark die-cut tiles,
 * and their names sit over the title, so every group's card reads as that
 * group's: the groups run their events, DEVSA is the shared calendar they
 * publish to. DEVSA is only the small alt mark and the address at the foot.
 * Its own events put the colour mark, the prompt and the TV clapperboard in the
 * stickers instead, and a conference's events wear that conference's art.
 *
 * No QR code. On a phone feed the viewer is holding the camera that would
 * have to scan it; Share sends the event link with the image instead, and
 * the address here is short enough to type.
 */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [event, fonts, assets] = await Promise.all([getEventBySlug(slug), stickerFonts(), socialAssets()])
  // No poster for an event that is not published: see getEventBySlug.
  if (!event.found) return new Response("Event not found", { status: 404 })
  // A DreamTech session has its banner's look from dreamweek.org, at this size.
  const dreamtech = dreamtechSession(event.rsvpUrl)
  if (dreamtech) return dreamtechEventImage(event, dreamtech, "poster", slug)
  const { date, time } = eventWhenParts(event)
  const { shown, logos, names, aspects } = await eventHosts(event)
  const coHosts = event.official && event.hosts.length ? event.hosts.map((h) => h.name).join(" + ") : null

  return new ImageResponse(
    (
      <EventSocial
        a={assets}
        p={{
          title: event.title,
          eyebrow: !event.official ? `Hosted by ${names}` : coHosts ? `With ${coHosts}` : null,
          date,
          time,
          place: eventPlace(event),
          registers: event.registers,
          unlisted: event.unlisted,
          official: event.official,
          brand: event.brand,
          hosts: shown.map((h, i) => ({ name: h.name, logo: logos[i]!, aspect: aspects[i] })).filter((h) => h.logo),
        }}
      />
    ),
    {
      width: 1080,
      height: 1350,
      fonts,
      headers: {
        // Named for the event, so a download is not "social.png".
        "Content-Disposition": `inline; filename="${slug}.png"`,
      },
    }
  )
}
