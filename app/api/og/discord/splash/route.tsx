import { ImageResponse } from "next/og"
import { LOGO_COLORS } from "@/lib/og-brand"
import { Sticker, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * The DEVSA Discord's invite background (December 2026): Discord's "Invite Splash Background", 1920 × 1080, set
 * in Server Settings and shown behind the join card whenever someone opens an invite. Same grammar as the share
 * cards (lib/og-sticker-card.tsx): the dark ground, the three colors across the top, the words in sans and
 * serif, the address in mono, pixel stickers with a white die-cut edge.
 *
 * Discord centres its join card on top of this, about 480px wide, so the middle third is left empty: the words
 * sit on the left, the stickers (the color mark, the prompt, TV and FM) on the right, and nothing important
 * hides behind the card. Download from this
 * route and upload it in Discord; the site does not use it.
 */
export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  const k = 1.6
  return new ImageResponse(
    (
      <div style={{ height: "100%", width: "100%", display: "flex", backgroundColor: "#0a0a0a", fontFamily: "Geist Sans", position: "relative" }}>
        <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, height: 16 }}>
          <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.teal }} />
          <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.pink }} />
          <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.orange }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 760, padding: "0 0 0 120px" }}>
          <span style={{ display: "flex", flexDirection: "column", fontSize: 100, fontWeight: 700, color: "#ffffff", lineHeight: 1.0, letterSpacing: "-0.035em" }}>
            <span>Between the</span>
            <span>meetups.</span>
          </span>
          <span style={{ marginTop: 22, fontFamily: "Geist Serif", fontSize: 54, color: "#a1a1aa", lineHeight: 1.08, letterSpacing: "-0.02em" }}>
            Where San Antonio&apos;s learners and builders talk.
          </span>
          <span style={{ display: "flex", marginTop: 48, fontFamily: "Geist Mono", fontSize: 34, fontWeight: 500, color: "#ffffff" }}>
            devsa.community<span style={{ color: LOGO_COLORS.pink }}>/discord</span>
          </span>
        </div>

        <div style={{ display: "flex", position: "relative", flex: 1, marginLeft: 460 }}>
          <Sticker src={s.markColor} kind="markColor" width={300 * k} style={{ left: 120, top: 150, transform: "rotate(-5deg)" }} />
          <Sticker src={s.prompt} kind="prompt" width={170 * k} style={{ left: 40, top: 560, transform: "rotate(6deg)" }} />
          <Sticker src={s.tv} kind="tv" width={125 * k} style={{ left: 380, top: 580, transform: "rotate(-8deg)" }} />
          <Sticker src={s.fm} kind="fm" width={95 * k} style={{ left: 200, top: 790, transform: "rotate(-6deg)" }} />
        </div>
      </div>
    ),
    { width: 1920, height: 1080, fonts }
  )
}
