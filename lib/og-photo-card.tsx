import { LOGO_COLORS } from "@/lib/og-brand"

/**
 * The share card for a page that leads with a photograph (November 2026): the homepage and Building Together.
 * The /follow card's grammar (dark ground, the mark's three colours across the top, a semibold line over a muted
 * Geist Serif one, the address in mono), with the page's own hero photograph on the right, fading into the ground.
 *
 * Fonts: pass loadSerifFonts() and loadBrandMonoFonts() (Geist Sans 700, Geist Serif 400, Geist Mono 500).
 */
export function PhotoCard({
  title,
  accent,
  hook,
  address,
  photo,
  logo,
}: {
  title: string
  accent: string
  hook: string
  /** The page's address after the domain, set in pink, e.g. "/buildingtogether"; "" for the homepage. */
  address: string
  photo: string | null
  logo: string | null
}) {
  return (
    <div style={{ height: "100%", width: "100%", display: "flex", backgroundColor: "#0a0a0a", fontFamily: "Geist Sans", position: "relative" }}>
      {photo && (
        <div style={{ display: "flex", position: "absolute", top: 0, right: 0, bottom: 0, width: 560 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} width={560} height={630} alt="" />
          {/* The photograph fades into the ground on its left edge, as the Building Together hero's does. */}
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              width: 260,
              backgroundImage: "linear-gradient(to right, #0a0a0a, rgba(10,10,10,0))",
            }}
          />
        </div>
      )}

      <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, height: 10 }}>
        <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.teal }} />
        <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.pink }} />
        <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.orange }} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 800, padding: "0 0 0 72px" }}>
        {/* The mark alone, no wordmark beside it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {logo && <img src={logo} width={88} height={66} alt="" style={{ marginBottom: 36 }} />}
        <span style={{ fontSize: 74, fontWeight: 700, color: "#ffffff", lineHeight: 1, letterSpacing: "-0.035em" }}>{title}</span>
        <span style={{ marginTop: 6, fontFamily: "Geist Serif", fontSize: 74, fontWeight: 400, color: "#a1a1aa", lineHeight: 1.05, letterSpacing: "-0.02em" }}>
          {accent}
        </span>
        <span style={{ marginTop: 30, fontSize: 25, fontWeight: 400, color: "#d4d4d8", lineHeight: 1.45, maxWidth: 580 }}>{hook}</span>
        <span style={{ display: "flex", marginTop: 34, fontFamily: "Geist Mono", fontSize: 28, fontWeight: 500, color: "#ffffff" }}>
          devsa.community{address && <span style={{ color: LOGO_COLORS.pink }}>{address}</span>}
        </span>
      </div>
    </div>
  )
}
