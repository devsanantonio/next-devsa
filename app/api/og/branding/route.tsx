import { ImageResponse } from "next/og"
import { Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * The branding page's share card, on the site's sticker card (lib/og-sticker-card.tsx, December 2026). Both
 * versions of the mark as stickers, since the page is about how to use them.
 */
export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  return new ImageResponse(
    (
      <StickerCard
        headline="The logo, the colors."
        serif="And how to use them."
        body="Logos, colors, type and voice, plus the conference wordmarks. For press, partners and community use."
        path="/branding"
        art={
          <>
            <Sticker src={s.markColor} kind="markColor" width={290} style={{ left: 150, top: 90, transform: "rotate(5deg)" }} />
            <Sticker src={s.mark} kind="mark" width={230} style={{ left: 60, top: 340, transform: "rotate(-6deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
