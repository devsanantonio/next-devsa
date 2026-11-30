import { ImageResponse } from "next/og"
import { PhotoCard } from "@/lib/og-photo-card"
import { ogAltLogo, ogPhoto } from "@/lib/og-photo"
import { loadBrandMonoFonts, loadSerifFonts } from "@/lib/og-fonts"

export const runtime = "nodejs"

/**
 * The homepage's share card (rebuilt November 2026), saying what the hero says: "Where San Antonio builds", and the
 * why in one line. It was "Find your people. Build your future." over a description of DEVSA as "the bridge", which
 * the homepage no longer says. The photograph is the hero's first frame, black and white as the homepage sets it.
 * No group count: the card is cached by every site that unfurls it, and a number in it would go stale.
 */
export async function GET() {
  const [serif, mono, photo, logo] = await Promise.all([
    loadSerifFonts(),
    loadBrandMonoFonts(),
    ogPhoto("hero/sastw-student-stage.webp", 560, 630, { grayscale: true }),
    ogAltLogo(),
  ])
  return new ImageResponse(
    (
      <PhotoCard
        title="Where San Antonio"
        accent="builds."
        hook="San Antonio never lacked builders. It lacked anything connecting them. DEVSA is that connection."
        address=""
        photo={photo}
        logo={logo}
      />
    ),
    { width: 1200, height: 630, fonts: [...serif, ...mono] }
  )
}
