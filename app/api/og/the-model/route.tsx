import { ImageResponse } from "next/og"
import { MODEL_INK, MODEL_LAVENDER } from "@/data/the-model/2026"
import { ConferenceOgCard, MarkSticker, stickerFonts, png } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * The Model's share card (December 2026), on /follow's card (lib/og-conference.tsx): the wordmark as the hero
 * sets it (THE in Geist Mono, MODEL in a lavender selection), and the hero's pixel Claude Code mascots as
 * stickers, each with a white die-cut edge drawn as a stroke under the glyph.
 */
const GLYPH =
  "M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z"

function Mascot({ size, style }: { size: number; style: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="-2 2 28 21" style={{ position: "absolute", ...style }}>
      <path d={GLYPH} fill="#ffffff" fillRule="evenodd" stroke="#ffffff" strokeWidth={2.4} strokeLinejoin="miter" />
      <path d={GLYPH} fill={MODEL_LAVENDER} fillRule="evenodd" />
      {/* The eyes, redrawn dark: the white edge's stroke fills the glyph's eye holes. */}
      <path d="M6 8.102h1.488v2.847H6zM16.51 8.102H18v2.847h-1.49z" fill="#0a0a0a" />
    </svg>
  )
}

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
