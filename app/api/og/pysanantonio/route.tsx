import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { PYSA_COLORS, PYSA_HOOK, PYSA_WORDMARK } from "@/data/pysa/2026"
import { ConferenceOgCard, MarkSticker, stickerFonts, png } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * PySanAntonio's share card (December 2026), on /follow's card (lib/og-conference.tsx): the traced wordmark
 * (SVG, inlined from disk; Satori can't read WebP), and the luchador mariachi as a die-cut sticker
 * (public/og/conferences/pysa-mascot.png, from public/pysa/mascot-bust.webp). The body is the hero's turn.
 */
export async function GET() {
  const [fonts, mascot, mark, svg] = await Promise.all([
    stickerFonts(),
    png("og", "conferences", "pysa-mascot.png"),
    png("og", "conferences", "mark-alt.png"),
    readFile(path.join(process.cwd(), "public", PYSA_WORDMARK.svgDark)),
  ])
  const wordmark = `data:image/svg+xml;base64,${svg.toString("base64")}`
  return new ImageResponse(
    (
      <ConferenceOgCard
        wordmark={
          <div style={{ display: "flex" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={wordmark} width={560} height={112} alt="" />
          </div>
        }
        serif="For the people writing Python in San Antonio."
        body={PYSA_HOOK.turn}
        slug="pysanantonio"
        accent={PYSA_COLORS.yellow}
        art={
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mascot} width={430} height={373} alt="" style={{ position: "absolute", left: 40, top: 70, transform: "rotate(-5deg)" }} />
            <MarkSticker src={mark} style={{ left: 250, top: 440, transform: "rotate(4deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
