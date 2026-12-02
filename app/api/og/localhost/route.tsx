import { ImageResponse } from "next/og"
import { MarkSticker, Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * localhost:210's share card, on the site's sticker card (lib/og-sticker-card.tsx, December 2026). The >_
 * prompt is the sticker: localhost is the terminal's word for home.
 */
export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  return new ImageResponse(
    (
      <StickerCard
        headline="Eight APIs."
        serif="No one place to find them."
        body="San Antonio's open data, across eight publishers. localhost:210 brings them together in one open repo."
        path="/localhost"
        art={
          <>
            <Sticker src={s.prompt} kind="prompt" width={300} style={{ left: 100, top: 100, transform: "rotate(5deg)" }} />
            <MarkSticker src={s.mark} style={{ left: 60, top: 400, transform: "rotate(-5deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
