import { ImageResponse } from "next/og"
import { NextRequest } from "next/server"
import { getDb, COLLECTIONS } from "@/lib/firebase-admin"
import { getPartner } from "@/lib/partners"
import { LogoSticker, MarkSticker, Sticker, StickerCard, stickerFonts, stickers } from "@/lib/og-sticker-card"
import { hostLogo } from "@/lib/og-event"
import { LOGO_COLORS } from "@/lib/og-brand"

export const runtime = "nodejs"

/**
 * The per-record card for a community group or a partner.
 *
 * It used to be two 340-line hand-rolled layouts on a white ground, each with
 * its own badge pill and header rule — so a shared group link looked nothing
 * like a shared page link from the same site. Both branches now go through the
 * shared card, which is the whole point of having one.
 *
 * A record's own description is the hook when it has one. Those are written by
 * the groups themselves in the admin, so they are trimmed rather than trusted
 * to be short: an unbounded string would push the footer off the card.
 *
 * December 2026: on the site's sticker card (lib/og-sticker-card.tsx). The sticker is the record's own logo on
 * a die-cut tile (prepared by hostLogo, as on the event cards), with the address in its colour, so a group's
 * shared link reads as the group's; DEVSA is the small alt mark beside it. A record with no usable logo, and
 * the fallback card, get the DEVSA stickers.
 *
 * Both misses fall through to a generic DEVSA card rather than a 500. A broken
 * share image is worse than a plain one, and these slugs come straight off a
 * URL anyone can type.
 */
/** A logo's colour, only if it reads on the dark card (WCAG 4.5:1 on #0a0a0a); null otherwise. */
function readable(color: string | null): string | null {
  const m = color?.match(/\d+/g)
  if (!m) return null
  const [r, g, b] = m.map((v) => {
    const c = Number(v) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return (lum + 0.05) / (0.0033 + 0.05) >= 4.5 ? color : null
}

const trim = (s: string | undefined, max = 130) => {
  const clean = (s || "").replace(/\s+/g, " ").trim()
  if (!clean) return ""
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const [fonts, s] = await Promise.all([stickerFonts(), stickers()])
  const art = (
    <>
      <Sticker src={s.markColor} kind="markColor" width={290} style={{ left: 130, top: 120, transform: "rotate(-5deg)" }} />
      <Sticker src={s.prompt} kind="prompt" width={160} style={{ left: 70, top: 390, transform: "rotate(6deg)" }} />
    </>
  )

  // The record's logo as the sticker, its colour for the address; DEVSA's stickers when there is no logo.
  const ownArt = async (logo?: string) => {
    const l = logo ? await hostLogo({ logo }) : null
    if (!l) return { art, accent: LOGO_COLORS.pink }
    return {
      art: (
        <>
          <LogoSticker src={l.src} size={300} style={{ left: 110, top: 120, transform: "rotate(-4deg)" }} />
          <MarkSticker src={s.mark} style={{ left: 260, top: 420, transform: "rotate(6deg)" }} />
        </>
      ),
      accent: readable(l.color) ?? LOGO_COLORS.pink,
    }
  }

  let community: { name: string; description?: string; logo?: string; speakersOpen?: boolean } | null = null
  try {
    const db = getDb()
    const doc = await db.collection(COLLECTIONS.COMMUNITIES).doc(slug).get()
    if (doc.exists) {
      const data = doc.data()
      community = { name: data?.name, description: data?.description, logo: data?.logo, speakersOpen: data?.speakersOpen === true }
    }
  } catch {}

  if (community?.name) {
    const own = await ownArt(community.logo)
    return new ImageResponse(
      (
        <StickerCard
          headline={community.name}
          // While the group's call for speakers is open, its card says so (December 2026): an organizer shares
          // /buildingtogether/<id>#speak to find speakers, and the fragment never reaches this route, so the
          // group's own card carries the call for as long as it's open.
          serif={community.speakersOpen ? "Open call for speakers." : "A San Antonio tech group."}
          body={
            community.speakersOpen
              ? "First talks welcome. Pitch a talk on the group's page, in about two minutes."
              : trim(community.description) || "Running its own events and publishing them to the city's shared calendar."
          }
          path={`/buildingtogether/${slug}`}
          accent={own.accent}
          art={own.art}
        />
      ),
      { width: 1200, height: 630, fonts }
    )
  }

  const partner = await getPartner(slug)
  if (partner?.name) {
    const pown = await ownArt(partner.logo)
    return new ImageResponse(
      (
        <StickerCard
          headline={partner.name}
          serif="A DEVSA partner."
          body={
            trim(partner.description) ||
            "Backing San Antonio's tech community: the rooms and the people that make the events happen."
          }
          path={`/buildingtogether/${slug}`}
          accent={pown.accent}
          art={pown.art}
        />
      ),
      { width: 1200, height: 630, fonts }
    )
  }

  return new ImageResponse(
    (
      <StickerCard
        headline="Building together."
        serif="Partners and communities."
        body="San Antonio's tech groups run themselves. DEVSA brings the room, the audience and the partners."
        path="/buildingtogether"
        art={art}
      />
    ),
    { width: 1200, height: 630, fonts }
  )
}
