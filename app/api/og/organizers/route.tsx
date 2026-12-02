import { ImageResponse } from "next/og"
import { LOGO_COLORS } from "@/lib/og-brand"
import { MarkSticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * Organizer access: "Your seat is open.", on the site's sticker card (lib/og-sticker-card.tsx, December 2026).
 *
 * The art is the page's headline drawn: a block of seats in the logo's three colours, the groups already in the
 * network, and one empty pink outline, the seat that's open. Set on a white die-cut panel so it reads as a
 * sticker like the others. The count of seats is an illustration, not a statistic, so it is not read from the
 * directory.
 */
const COLS = 5
const ROWS = 5
const SEAT = 40
const GAP = 12
const COLORS = [LOGO_COLORS.teal, LOGO_COLORS.pink, LOGO_COLORS.orange]

function Seat({ color, open }: { color?: string; open?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        width: SEAT,
        height: SEAT,
        borderRadius: "10px 10px 5px 5px",
        backgroundColor: open ? "transparent" : color,
        border: open ? `4px dashed ${LOGO_COLORS.pink}` : "none",
      }}
    />
  )
}

export async function GET() {
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  const total = COLS * ROWS
  return new ImageResponse(
    (
      <StickerCard
        headline="Your seat is open."
        serif="Run a group? Bring it here."
        body="For community groups and student orgs: one calendar, one directory, one audience."
        path="/organizers"
        art={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: GAP,
                position: "absolute",
                left: 110,
                top: 110,
                padding: 22,
                backgroundColor: "#0a0a0a",
                border: "8px solid #ffffff",
                borderRadius: 22,
                transform: "rotate(4deg)",
              }}
            >
              {Array.from({ length: ROWS }, (_, r) => (
                <div key={r} style={{ display: "flex", gap: GAP }}>
                  {Array.from({ length: COLS }, (_, c) => {
                    const i = r * COLS + c
                    return i === total - 1 ? <Seat key={c} open /> : <Seat key={c} color={COLORS[(r + c) % 3]} />
                  })}
                </div>
              ))}
            </div>
            <MarkSticker src={s.mark} style={{ left: 40, top: 430, transform: "rotate(-6deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
