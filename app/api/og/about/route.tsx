import { ImageResponse } from "next/og"
import { PhotoCard } from "@/lib/og-photo-card"
import { ogAltLogo, ogPhoto } from "@/lib/og-photo"
import { loadBrandMonoFonts, loadSerifFonts } from "@/lib/og-fonts"

export const runtime = "nodejs"

/**
 * /about's share card (rebuilt November 2026), in the homepage and Building Together cards' style, saying what the
 * page's hero says, with its photograph (/hero/techday2.webp, in colour as the hero keeps it). The hook was "One
 * channel: the calendar, the directory, DEVSA TV and DEVSA FM, and a few rooms a year": DEVSA FM is content for
 * YouTube, not part of what connects people (Jesse), and the rooms are four conferences a year.
 */
export async function GET() {
  const [serif, mono, photo, logo] = await Promise.all([
    loadSerifFonts(),
    loadBrandMonoFonts(),
    ogPhoto("hero/techday2.webp", 560, 630, { position: "top" }),
    ogAltLogo(),
  ])
  return new ImageResponse(
    (
      <PhotoCard
        title="Community"
        accent="infrastructure."
        hook="One channel connecting San Antonio's learners and builders with its tech groups. A 501(c)(3), run by a volunteer board."
        address="/about"
        photo={photo}
        logo={logo}
      />
    ),
    { width: 1200, height: 630, fonts: [...serif, ...mono] }
  )
}
