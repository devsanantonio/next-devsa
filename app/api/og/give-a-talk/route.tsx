import { ImageResponse } from "next/og"
import { MarkSticker, Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"
import { listCommunities } from "@/lib/communities"

export const runtime = "nodejs"

/**
 * Give a talk's share card, on the site's sticker card (lib/og-sticker-card.tsx, December 2026). How many
 * groups are looking for speakers is read live; with no open calls, or no read, it still says the true thing.
 */
export async function GET() {
  const [fonts, s, open] = await Promise.all([
    stickerFonts(),
    stickers(),
    listCommunities()
      .then((c) => c.filter((g) => g.speakersOpen).length)
      .catch(() => 0),
  ])
  const body = open
    ? `${open} San Antonio tech group${open === 1 ? " is" : "s are"} looking for speakers right now. First talks welcome.`
    : "Tell DEVSA about your talk, and we’ll find the San Antonio group it fits. First talks welcome."
  return new ImageResponse(
    (
      <StickerCard
        headline="Give a talk."
        serif="To a room that wants it."
        body={body}
        path="/give-a-talk"
        art={
          <>
            <Sticker src={s.prompt} kind="prompt" width={280} style={{ left: 110, top: 100, transform: "rotate(-6deg)" }} />
            <MarkSticker src={s.mark} style={{ left: 220, top: 400, transform: "rotate(5deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
