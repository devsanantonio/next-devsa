import { ImageResponse } from "next/og"
import { Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/** The code of conduct's share card, on the site's sticker card (lib/og-sticker-card.tsx, December 2026). */
export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  return new ImageResponse(
    (
      <StickerCard
        headline="One standard."
        serif="In every room."
        body="What we expect, what isn't tolerated, how to report a problem, and what happens next."
        path="/code-of-conduct"
        art={<Sticker src={s.mark} kind="mark" width={320} style={{ left: 100, top: 210, transform: "rotate(-4deg)" }} />}
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
