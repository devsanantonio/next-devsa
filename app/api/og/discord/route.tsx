import { ImageResponse } from "next/og"
import { MarkSticker, Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * The DEVSA Discord's share card (December 2026), on the site's sticker card (lib/og-sticker-card.tsx), for
 * devsa.community/discord. No member count: it changes every week and a card is shared for as long as the link
 * lives. The invite page's own background is the 1920 × 1080 splash at /api/og/discord/splash.
 */
export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  return new ImageResponse(
    (
      <StickerCard
        headline="Between the meetups."
        serif="Where San Antonio's learners and builders talk."
        body="The week's events every Monday, a question of the day, and Build-and-tell on Fridays."
        path="/discord"
        art={
          <>
            <Sticker src={s.markColor} kind="markColor" width={300} style={{ left: 130, top: 60, transform: "rotate(-5deg)" }} />
            <Sticker src={s.prompt} kind="prompt" width={190} style={{ left: 60, top: 330, transform: "rotate(6deg)" }} />
            <Sticker src={s.tv} kind="tv" width={130} style={{ left: 330, top: 320, transform: "rotate(-8deg)" }} />
            <MarkSticker src={s.mark} style={{ left: 250, top: 470, transform: "rotate(4deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
