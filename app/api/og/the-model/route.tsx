import { ImageResponse } from "next/og"
import { MODEL_INK, MODEL_LAVENDER } from "@/data/the-model/2026"
import { ConferenceOgCard, MarkSticker, ModelMascot as Mascot, stickerFonts, png } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * The Model's share card (December 2026), on /follow's card (lib/og-conference.tsx): the wordmark as the hero
 * sets it (THE in Geist Mono, MODEL in a lavender selection), and the hero's pixel Claude Code mascots as
 * stickers (ModelMascot in lib/og-sticker-card.tsx).
 */
export async function GET() {
  const [fonts, mark] = await Promise.all([stickerFonts(), png("og", "conferences", "mark-alt.png")])
  return new ImageResponse(
    (
      <ConferenceOgCard
        wordmark={
          <div style={{ display: "flex", alignItems: "center", fontFamily: "Geist Mono", fontWeight: 500, fontSize: 92, lineHeight: 1, letterSpacing: "-0.02em", color: "#ededed" }}>
            <span style={{ display: "flex" }}>THE</span>
            <span style={{ display: "flex", marginLeft: 30, padding: "6px 14px", backgroundColor: MODEL_LAVENDER, color: MODEL_INK }}>MODEL</span>
          </div>
        }
        serif="For creators, founders and builders."
        body="DEVSA's AI conference: an afternoon of people showing what they've made with AI."
        slug="the-model"
        accent={MODEL_LAVENDER}
        art={
          <>
            <Mascot size={130} style={{ left: 70, top: 36, transform: "rotate(-8deg)" }} />
            <Mascot size={290} style={{ left: 150, top: 150, transform: "rotate(5deg)" }} />
            <Mascot size={110} style={{ left: 370, top: 40, transform: "rotate(10deg)" }} />
            <MarkSticker src={mark} style={{ left: 60, top: 430, transform: "rotate(-4deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
