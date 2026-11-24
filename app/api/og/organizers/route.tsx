import { ImageResponse } from "next/og"
import { DevsaLogoMark, LOGO_COLORS } from "@/lib/og-brand"
import { DEVSA } from "@/lib/og-card"
import { loadBrandFonts } from "@/lib/og-fonts"

export const runtime = "nodejs"

/**
 * Organizer access: "Your seat is open."
 *
 * The one card that steps outside OgCard's layout, by one element: on the right, a block of seats.
 * Filled seats in the logo's three colours are the groups already in the network; the last one is an
 * empty pink outline, the seat that's open. It is the page's headline drawn, so the card, the page and
 * the roundtable post that links here ("Your seat is open: devsa.community/organizers") all say the
 * same thing. Everything else is OgCard's: dark ground, the mark at 110px, the title in white then pink,
 * a grey hook, the quiet footer. The count of seats is an illustration, not a statistic, so it is not
 * read from the directory.
 */
const COLS = 5
const ROWS = 6
const SEAT = 46
const GAP = 14
const COLORS = [LOGO_COLORS.teal, LOGO_COLORS.pink, LOGO_COLORS.orange]

function Seat({ color, open }: { color?: string; open?: boolean }) {
  // a seat: a rounded back over a cushion, as one shape
  return (
    <div
      style={{
        display: "flex",
        width: SEAT,
        height: SEAT,
        borderRadius: "12px 12px 6px 6px",
        backgroundColor: open ? "transparent" : color,
        border: open ? `4px dashed ${DEVSA.accent}` : "none",
        opacity: open ? 1 : 0.9,
      }}
    />
  )
}

export async function GET() {
  const fonts = await loadBrandFonts()
  const total = COLS * ROWS
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          backgroundColor: DEVSA.bg,
          fontFamily: "Geist Sans",
          padding: "56px 64px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex" }}>
            <DevsaLogoMark size={110} bodyColor={DEVSA.logoBody} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
            <span style={{ fontSize: 84, fontWeight: 700, color: DEVSA.ink, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
              Your seat is
            </span>
            <span style={{ fontSize: 84, fontWeight: 700, color: DEVSA.accent, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
              open.
            </span>
            <span style={{ marginTop: 26, maxWidth: 600, fontSize: 28, fontWeight: 400, color: DEVSA.muted, lineHeight: 1.4 }}>
              Run a community group or a student org? One calendar, one directory, one audience.
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, color: DEVSA.footMuted }}>
            <span>Organizer access</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flex: 1, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: GAP }}>
              {Array.from({ length: ROWS }, (_, r) => (
                <div key={r} style={{ display: "flex", gap: GAP }}>
                  {Array.from({ length: COLS }, (_, c) => {
                    const i = r * COLS + c
                    return i === total - 1 ? <Seat key={c} open /> : <Seat key={c} color={COLORS[(r + c) % 3]} />
                  })}
                </div>
              ))}
            </div>
          </div>
          <span style={{ fontSize: 18, color: DEVSA.footMuted }}>devsa.community/organizers</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts }
  )
}
