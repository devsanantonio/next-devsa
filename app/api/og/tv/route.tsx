import { ImageResponse } from "next/og"
import { LogoSticker, MarkSticker, Sticker, StickerCard, png, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * DEVSA TV's share card (December 2026, rebuilt from scratch), on the site's sticker card
 * (lib/og-sticker-card.tsx). The DEVSA TV clapperboard sprite (arm open) is the big sticker, TVSA's logo
 * (public/tv/tvsa.png, its dark-ground version) on a die-cut tile is the credit, and the alt DEVSA mark rides
 * along as on every card. No "DEVSA TV" wordmark beside the mark; TVSA is "San Antonio's public access
 * channel". The weekly slots and the three cable providers' logos are on it (2026-12-03): they are what the
 * card is for. No one-off dates ("premieres tonight"): a card is shared for as long as the link lives.
 */
// The cable providers' logos (public/og/tv-*.png: PNGs of the dark-ground SVGs in public/tv/, because Satori
// draws SVG without CSS and AT&T's relies on a stylesheet), each at a height that gives the three the same weight.
const CHANNELS = [
  { file: "tv-spectrum.png", w: 574, h: 120, height: 24, number: "20" },
  { file: "tv-grande.png", w: 347, h: 114, height: 34, number: "19" },
  { file: "tv-att.png", w: 292, h: 120, height: 32, number: "99" },
]

export async function GET() {
  const [fonts, s, tvsa, ...logos] = await Promise.all([
    stickerFonts(),
    stickers(),
    png("tv", "tvsa.png"),
    ...CHANNELS.map((c) => png("og", c.file)),
  ])
  return new ImageResponse(
    (
      <StickerCard
        headline="On your TV."
        serif="Watch San Antonio build."
        body={"Twice a week on TVSA: Wednesdays 11:30\u00a0AM, Thursdays 7:30\u00a0PM. On demand on YouTube."}
        extra={
          // The three providers as they appear on the page: each logo over its channel number.
          <div style={{ display: "flex", gap: 44, alignItems: "flex-end" }}>
            {CHANNELS.map((c, i) => (
              <div key={c.file} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", height: 36, alignItems: "center" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logos[i]} width={Math.round((c.w * c.height) / c.h)} height={c.height} alt="" />
                </div>
                <span style={{ marginTop: 6, fontSize: 34, fontWeight: 700, color: "#ffffff", lineHeight: 1 }}>{c.number}</span>
              </div>
            ))}
          </div>
        }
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
