import { ImageResponse } from "next/og"
import { Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"
import { listCommunities } from "@/lib/communities"

export const runtime = "nodejs"

/**
 * The community calendar's share card, on the site's sticker card (lib/og-sticker-card.tsx, December 2026).
 * The count is read from Firestore as the page reads it; a hardcoded number is how earlier cards came to
 * publish stale ones.
 */
export async function GET() {
  const [fonts, s, count] = await Promise.all([
    stickerFonts(),
    stickers(),
    listCommunities()
      .then((c) => c.length)
      .catch(() => 0),
  ])
  const who = count ? `All ${count} of San Antonio’s tech communities` : "San Antonio’s tech communities"
  return new ImageResponse(
    (
      <StickerCard
        headline="Every group."
        serif="One calendar."
        body={`${who} publish here. Subscribe once and every event lands in your own calendar.`}
        path="/events"
        art={
          <>
            <Sticker src={s.markColor} kind="markColor" width={300} style={{ left: 120, top: 110, transform: "rotate(-5deg)" }} />
            <Sticker src={s.prompt} kind="prompt" width={180} style={{ left: 60, top: 380, transform: "rotate(6deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
