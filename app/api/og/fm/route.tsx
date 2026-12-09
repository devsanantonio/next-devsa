import { ImageResponse } from "next/og"
import { MarkSticker, Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * DEVSA FM's share card (December 2026, rebuilt from scratch), on the site's sticker card
 * (lib/og-sticker-card.tsx). The DEVSA FM radio sprite, antenna up and notes rising, is the sticker, with the
 * alt DEVSA mark beside it as on every card. No "DEVSA FM" wordmark beside the mark. The words follow the
 * page's title, "Lofi beats, ASCII streets": lofi editions on YouTube, downtown in ASCII, open source. Not "livestream": each edition premieres
 * once and then plays anytime (lib/devsa-fm.ts).
 */
export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  return new ImageResponse(
    (
      <StickerCard
        headline="Lofi beats,"
        serif="ASCII streets."
        body="Tejano lofi over downtown San Antonio drawn in text characters, on YouTube to play anytime. Open source: anyone can build a scene."
        path="/fm"
        art={
          <>
            <Sticker src={s.fm} kind="fm" width={340} style={{ left: 150, top: -10, transform: "rotate(5deg)" }} />
            <MarkSticker src={s.mark} style={{ left: 40, top: 110, transform: "rotate(-6deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
