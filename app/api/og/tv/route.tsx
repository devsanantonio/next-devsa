import { ImageResponse } from "next/og"
import { LogoSticker, MarkSticker, Sticker, StickerCard, png, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * DEVSA TV's share card (December 2026, rebuilt from scratch), on the site's sticker card
 * (lib/og-sticker-card.tsx). The DEVSA TV clapperboard sprite (arm open) is the big sticker, TVSA's logo
 * (public/tv/tvsa.png, its dark-ground version) on a die-cut tile is the credit, and the alt DEVSA mark rides
 * along as on every card. No "DEVSA TV" wordmark beside the mark; TVSA is "San Antonio's public access
 * channel". No air dates on the card: they change, and a card is shared for as long as the link lives.
 */
export async function GET() {
  const [fonts, s, tvsa] = await Promise.all([stickerFonts(), stickers(), png("tv", "tvsa.png")])
  return new ImageResponse(
    (
      <StickerCard
        headline="On your TV."
        serif="From the meetup room to your living room."
        body="DEVSA programming airs on TVSA, San Antonio's public access channel, twice a week: Spectrum 20, Grande 19 and AT&T 99."
        path="/tv"
        art={
          <>
            <Sticker src={s.tv} kind="tv" width={290} style={{ left: 150, top: 40, transform: "rotate(-6deg)" }} />
            <LogoSticker src={tvsa} size={190} style={{ left: 40, top: 390, transform: "rotate(5deg)" }} />
            <MarkSticker src={s.mark} style={{ left: 290, top: 440, transform: "rotate(-4deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
