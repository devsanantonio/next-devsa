import { ImageResponse } from "next/og"
import { MarkSticker, Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * DEVSA FM's share card (December 2026, rebuilt from scratch), on the site's sticker card
 * (lib/og-sticker-card.tsx). The DEVSA FM radio sprite, antenna up and notes rising, is the sticker, with the
 * alt DEVSA mark beside it as on every card. No "DEVSA FM" wordmark beside the mark. The words follow the
 * page: a lofi livestream on YouTube, downtown at night in ASCII, open source.
 */
export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  return new ImageResponse(
    (
      <StickerCard
        headline="A night in San Antonio."
        serif="In ASCII, with lofi."
        body="DEVSA's lofi livestream on YouTube: downtown at night, with Tejano lofi. Open source, and anyone can build a scene."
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
