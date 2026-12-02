import { ImageResponse } from "next/og"
import { ACCESS_GREEN, AG_HOOK } from "@/data/access-granted/2026"
import { ConferenceOgCard, MarkSticker, stickerFonts, png } from "@/lib/og-sticker-card"

export const runtime = "nodejs"

/**
 * Access Granted's share card (December 2026), on /follow's card (lib/og-conference.tsx): the wordmark in
 * Oswald as the hero sets it, ACCESS in terminal green, and the hero's circuit-board lock (its video's poster
 * frame, public/og/conferences/ag-lock.png), edges faded into the card. Not public/access-granted/padlock.png:
 * that older lock carries the Startup + Tech Week logo, which came off the conference pages. The body is the
 * hero's turn (AG_HOOK).
 */
export async function GET() {
  const [fonts, lock, mark] = await Promise.all([
    stickerFonts(),
    png("og", "conferences", "ag-lock.png"),
    png("og", "conferences", "mark-alt.png"),
  ])
  return new ImageResponse(
    (
      <ConferenceOgCard
        wordmark={
          <div style={{ display: "flex", gap: 22, fontFamily: "Oswald", fontWeight: 700, fontSize: 84, lineHeight: 0.95, textTransform: "uppercase", letterSpacing: "-0.01em" }}>
            <span style={{ display: "flex", color: ACCESS_GREEN }}>Access</span>
            <span style={{ display: "flex", color: "#ffffff" }}>Granted</span>
          </div>
        }
        serif="Built with San Antonio's hacker community."
        body={`DEVSA's security conference. ${AG_HOOK.turn}`}
        slug="access-granted"
        accent={ACCESS_GREEN}
        art={
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lock} width={396} height={560} alt="" style={{ position: "absolute", left: 110, top: 40 }} />
            <MarkSticker src={mark} style={{ left: 40, top: 440, transform: "rotate(-5deg)" }} />
          </>
        }
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
