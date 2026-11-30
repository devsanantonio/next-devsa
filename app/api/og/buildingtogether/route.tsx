import { ImageResponse } from "next/og"
import { PhotoCard } from "@/lib/og-photo-card"
import { ogAltLogo, ogPhoto } from "@/lib/og-photo"
import { loadBrandMonoFonts, loadSerifFonts } from "@/lib/og-fonts"

export const runtime = "nodejs"

/**
 * Building Together's share card (rebuilt November 2026), saying what the page's hero says: "Make the Rooms Easier
 * to Run", and the promise. It was "Bring the idea. We'll bring the builders.", a title the page dropped. The
 * photograph is the hero's, the SA Startup + Tech Week stage, in colour as the page keeps it (Jesse).
 */
export async function GET() {
  const [serif, mono, photo, logo] = await Promise.all([
    loadSerifFonts(),
    loadBrandMonoFonts(),
    ogPhoto("hero/sastw-stage-wide.webp", 560, 630, { position: "right" }),
    ogAltLogo(),
  ])
  return new ImageResponse(
    (
      <PhotoCard
        title="Make the rooms"
        accent="easier to run."
        hook="San Antonio's groups and student orgs, the partners who back them, and the ways in. No sales funnel, no false promises."
        address="/buildingtogether"
        photo={photo}
        logo={logo}
      />
    ),
    { width: 1200, height: 630, fonts: [...serif, ...mono] }
  )
}
