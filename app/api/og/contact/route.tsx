import { ImageResponse } from "next/og"
import { MarkSticker, StickerCard, png, stickerFonts, stickers } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * The contact page's share card (January 2027), on the site's sticker card. It had none: a link to /contact showed no
 * picture on LinkedIn and the homepage's on X. "There's a door for that" is the page's own idea, one door per reason to
 * write, and the sticker is the Hello Builder one from the follow page.
 */
export async function GET() {
  const [fonts, s, hello] = await Promise.all([stickerFonts(), stickers(), png("og", "sticker-hello.png")])
  return new ImageResponse(
    (
      <StickerCard
        headline="Say hello."
        serif="There's a door for that."
        body="Partner with us, list your group, give a talk, donate or just ask."
        path="/contact"
        art={
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hello} width={380} alt="" style={{ position: "absolute", left: 80, top: 90, transform: "rotate(5deg)" }} />
            <MarkSticker src={s.mark} style={{ left: 60, top: 390, transform: "rotate(-6deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
