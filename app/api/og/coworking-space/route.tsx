import { ImageResponse } from "next/og"
import { Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * The coworking space's share card, on the site's sticker card (lib/og-sticker-card.tsx, December 2026). The
 * room closed in September 2026; the page is a record and a thank-you, and the card says so.
 */
export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  return new ImageResponse(
    (
      <StickerCard
        headline="The room at Geekdom."
        serif="A record, and a thank-you."
        body="For two years DEVSA kept a space open to anyone building, staffed by volunteers. It closed in September 2026."
        path="/coworking-space"
        art={
          <>
            <Sticker src={s.markColor} kind="markColor" width={280} style={{ left: 120, top: 150, transform: "rotate(4deg)" }} />
            <Sticker src={s.prompt} kind="prompt" width={150} style={{ left: 280, top: 400, transform: "rotate(-7deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
