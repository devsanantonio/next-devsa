import { ImageResponse } from "next/og"
import { MH_HOOK } from "@/data/more-human/2026"
import { ConferenceOgCard, MarkSticker, stickerFonts, png } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

const AMBER = "#ff9900"

/**
 * More Human Than Human's share card (December 2026), on /follow's card (lib/og-conference.tsx): the wordmark
 * in the site's black sans as the hero sets it, THAN HUMAN in amber, and the hero's glowing head. The head is
 * light on black, so it sits on the card without a die-cut edge (public/og/conferences/mhth-head.png, black
 * made transparent); the DEVSA mark is the one sticker.
 */
export async function GET() {
  const [fonts, head, mark] = await Promise.all([
    stickerFonts(),
    png("og", "conferences", "mhth-head.png"),
    png("og", "conferences", "mark-alt.png"),
  ])
  return new ImageResponse(
    (
      <ConferenceOgCard
        wordmark={
          <div style={{ display: "flex", flexDirection: "column", fontWeight: 800, fontSize: 76, lineHeight: 0.92, letterSpacing: "-0.03em", textTransform: "uppercase" }}>
            <span style={{ color: "#ededed" }}>More Human</span>
            <span style={{ color: AMBER }}>Than Human</span>
          </div>
        }
        serif="For developers and engineers."
        body={MH_HOOK.turn}
        slug="morehumanthanhuman"
        accent={AMBER}
        art={
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={head} width={480} height={480} alt="" style={{ position: "absolute", left: 20, top: 70 }} />
            <MarkSticker src={mark} style={{ left: 280, top: 455, transform: "rotate(5deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
