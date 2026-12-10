import { ImageResponse } from "next/og"
import { PhotoCard } from "@/lib/og-photo-card"
import { ogAltLogo, ogPhoto } from "@/lib/og-photo"
import { loadBrandMonoFonts, loadSerifFonts } from "@/lib/og-fonts"

export const runtime = "nodejs"

/**
 * /sponsor's share card (December 2026), in the About and Building Together cards' style. The page is sent by
 * link in outreach emails, so this card is the first thing a sponsor sees; it used /api/og/home until then, which
 * previewed the homepage. It says what the page's hero says, over the hero's photograph, the full room at The Model
 * (/hero/sastw-room-tables.webp). The page is noindex; a card does not change that.
 */
export async function GET() {
  const [serif, mono, photo, logo] = await Promise.all([
    loadSerifFonts(),
    loadBrandMonoFonts(),
    ogPhoto("hero/sastw-room-tables.webp", 560, 630),
    ogAltLogo(),
  ])
  return new ImageResponse(
    (
      <PhotoCard
        title="Meet San Antonio’s"
        accent="Builders."
        hook="Four conferences a year, every one at capacity, and one channel for the city’s tech groups. DEVSA’s 2027 sponsorship."
        address="/sponsor"
        photo={photo}
        logo={logo}
      />
    ),
    { width: 1200, height: 630, fonts: [...serif, ...mono] }
  )
}
