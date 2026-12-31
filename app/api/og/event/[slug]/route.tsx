import { ImageResponse } from "next/og"
import { NextRequest } from "next/server"
import { dreamtechSession } from "@/data/dreamtech/schedule-2027"
import { dreamtechEventImage } from "@/lib/og-dreamtech"
import { LogoSticker, Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"
import { getEventBySlug, eventWhen, eventHosts } from "@/lib/og-event"

export const runtime = "nodejs"

/**
 * The share card for one calendar event (1200x630, the link preview). The
 * data comes from lib/og-event, shared with the 1080x1350 social graphic.
 *
 * December 2026: on the site's sticker card (lib/og-sticker-card.tsx): the title, the date as the serif line,
 * the room, and the address. The stickers are the hosts' own logos, each on a dark die-cut tile, so a group's
 * event still reads as the group's; DEVSA's own events and events with no host on record get the DEVSA
 * stickers instead.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const [event, fonts, s] = await Promise.all([getEventBySlug(slug), stickerFonts(), stickers()])
  const devsaArt = (
    <>
      <Sticker src={s.markColor} kind="markColor" width={290} style={{ left: 130, top: 120, transform: "rotate(-5deg)" }} />
      <Sticker src={s.prompt} kind="prompt" width={160} style={{ left: 70, top: 390, transform: "rotate(6deg)" }} />
    </>
  )

  // Not a published event (see getEventBySlug): the calendar's own card, not
  // one built from whatever words the URL spells.
  if (!event.found) {
    return new ImageResponse(
      (
        <StickerCard
          headline="Every group."
          serif="One calendar."
          body="San Antonio's tech community events, in one place."
          path="/events"
          art={devsaArt}
        />
      ),
      { width: 1200, height: 630, fonts }
    )
  }
  // A DreamTech session has its banner's look from dreamweek.org, at this size.
  const dreamtech = dreamtechSession(event.rsvpUrl)
  if (dreamtech) return dreamtechEventImage(event, dreamtech, "card", slug)
  const when = eventWhen(event)

  /*
   * The hosts lead, not DEVSA.
   *
   * Groups sharing their own event from the calendar told us the card read as
   * a DEVSA event: the DEVSA mark sat in the top-left where a brand goes, and
   * the hosts were a grey line under the date. Now the hosts' logos and names
   * take that corner, and DEVSA is only the address in the footer,
   * devsa.community/events: the calendar the event is listed on, which is all
   * DEVSA is to it. DEVSA's own events (isOfficial) and events with no host on
   * record keep the mark.
   */
  const { shown, logos, names } = await eventHosts(event)

  // The hosts, named small above the title; their logos are the stickers.
  const header = shown.length ? (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={{ fontFamily: "Geist Mono", fontSize: 16, fontWeight: 500, color: "#a1a1aa", letterSpacing: "0.14em", textTransform: "uppercase" }}>
        Hosted by
      </span>
      <span style={{ marginTop: 6, fontSize: names.length > 48 ? 22 : 26, fontWeight: 700, color: "#ffffff", maxWidth: 580, lineHeight: 1.2 }}>
        {names}
      </span>
    </div>
  ) : undefined

  // Up to three host logos as die-cut stickers: a dark tile (no white boxes behind a logo; see hostLogo) with
  // the white edge the other stickers have, stepped down the art box with alternating tilts.
  const tiles = shown.map((h, i) => ({ name: h.name, logo: logos[i] })).filter((t) => t.logo).slice(0, 3)
  const tile = tiles.length === 1 ? 300 : tiles.length === 2 ? 230 : 180
  const SPOTS = [
    { left: 120, top: 70, rotate: -5 },
    { left: 230, top: 300, rotate: 6 },
    { left: 40, top: 380, rotate: -3 },
  ]
  const ONE = { left: 110, top: 150, rotate: -4 }
  const hostArt = tiles.length ? (
    <>
      {tiles.map((t, i) => {
        const spot = tiles.length === 1 ? ONE : SPOTS[i]
        return (
          <LogoSticker
            key={t.name}
            src={t.logo!}
            size={tile}
            style={{ left: spot.left, top: spot.top, transform: `rotate(${spot.rotate}deg)` }}
          />
        )
      })}
    </>
  ) : null

  return new ImageResponse(
    (
      <StickerCard
        header={header}
        headline={event.title}
        serif={when || "Date to be announced"}
        body={[
          event.location || "San Antonio, TX",
          // An official event co-hosted with groups still credits them.
          event.official && event.hosts.length ? `With ${event.hosts.map((h) => h.name).join(" + ")}.` : "",
        ]
          .filter(Boolean)
          .join(". ")}
        path="/events"
        address={event.unlisted ? "Private event" : undefined}
        art={hostArt ?? (
          <>
            {devsaArt}
          </>
        )}
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
