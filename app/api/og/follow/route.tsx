import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { LOGO_COLORS } from "@/lib/og-brand"
import { loadBrandMonoFonts, loadSerifFonts } from "@/lib/og-fonts"

export const runtime = "nodejs"

/**
 * /follow's share card (November 2026): the page's headline, "One channel." in Geist Sans and "Every place to
 * find it." in Geist Serif, the channels named, the address in mono, and DEVSA's pixel sprites from the DEVSA FM
 * sessions as stickers: the DEVSA TV clapperboard (arm open), the DEVSA logo, the DEVSA FM radio with its notes.
 *
 * The sprites are PNG stills in public/follow/og-*.png, made from the same renders as the page's animated WebPs
 * (devsa-fm/scene/xmas-sprites.js), because Satori reads PNG, not WebP. Each has a white die-cut edge, so the
 * dark bodies hold on #0a0a0a. No "DEVSA" wordmark beside the mark.
 */
async function png(name: string) {
  const buf = await readFile(path.join(process.cwd(), "public", "follow", name))
  return `data:image/png;base64,${buf.toString("base64")}`
}

export async function GET() {
  const [serif, mono, tv, mark, fm] = await Promise.all([
    loadSerifFonts(),
    loadBrandMonoFonts(),
    png("og-tv.png"),
    png("og-mark.png"),
    png("og-fm.png"),
  ])
  const muted = "#a1a1aa"

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          backgroundColor: "#0a0a0a",
          fontFamily: "Geist Sans",
          position: "relative",
        }}
      >
        {/* The mark's three colours across the top. */}
        <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, height: 10 }}>
          <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.teal }} />
          <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.pink }} />
          <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.orange }} />
        </div>

        {/* Words. */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 660, padding: "0 0 0 72px" }}>
          <span style={{ fontSize: 92, fontWeight: 700, color: "#ffffff", lineHeight: 1, letterSpacing: "-0.035em" }}>
            One channel.
          </span>
          <span style={{ marginTop: 6, fontFamily: "Geist Serif", fontSize: 80, fontWeight: 400, color: muted, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
            Every place to find it.
          </span>
          <span style={{ marginTop: 34, fontSize: 25, fontWeight: 400, color: "#d4d4d8", lineHeight: 1.45, maxWidth: 560 }}>
            The calendar, Discord, Instagram, LinkedIn, X, YouTube, DEVSA TV and DEVSA FM.
          </span>
          <span style={{ display: "flex", marginTop: 38, fontFamily: "Geist Mono", fontSize: 32, fontWeight: 500, color: "#ffffff" }}>
            devsa.community<span style={{ color: LOGO_COLORS.pink }}>/follow</span>
          </span>
        </div>

        {/* The sprites, as stickers. */}
        <div style={{ display: "flex", position: "relative", flex: 1 }}>
          <img src={tv} width={207} height={252} alt="" style={{ position: "absolute", left: 24, top: 70, transform: "rotate(-7deg)" }} />
          <img src={fm} width={196} height={326} alt="" style={{ position: "absolute", right: 46, top: 40, transform: "rotate(6deg)" }} />
          <img src={mark} width={248} height={176} alt="" style={{ position: "absolute", left: 120, top: 368, transform: "rotate(-3deg)" }} />
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [...serif, ...mono] }
  )
}
