import { LOGO_COLORS } from "@/lib/og-brand"
import { ACCESS_GREEN } from "@/data/access-granted/2026"
import { MODEL_LAVENDER } from "@/data/the-model/2026"
import { PYSA_COLORS } from "@/data/pysa/2026"
import { LogoSticker, MarkSticker, ModelMascot, Sticker, png, stickers } from "@/lib/og-sticker-card"

/**
 * The event share graphic's layout (1080 × 1350), kept apart from the route (app/api/og/event/[slug]/social) so
 * it can be rendered from plain props: the route passes a real event, and a two- or three-host layout can be
 * checked without one existing.
 *
 * December 2026, from a review of the first sticker version:
 * - When is two lines: the date in the serif, the time on its own line in white. One serif line split mid-time
 *   ("6:00 – / 8:00 PM") and left "PM" alone.
 * - Where is the venue and the city (eventPlace), not the admin's full address.
 * - The foot says what to do: "RSVP at devsa.community/events" when the event has a way to sign up.
 * - The hosts line is 30px, readable in a feed; it is the line that credits the group.
 * - A wide wordmark gets a wide tile, so it is not shrunk to fit a square.
 * - An event with a conference brand wears that conference's art and accent, not the generic DEVSA stickers.
 */

export type SocialHost = { name: string; logo: string; aspect: number }

export type SocialProps = {
  title: string
  eyebrow: string | null
  date: string
  time: string
  place: string
  registers: boolean
  unlisted: boolean
  official: boolean
  brand: string | null
  hosts: SocialHost[]
}

const ACCENT: Record<string, string> = {
  "the-model": MODEL_LAVENDER,
  "access-granted": ACCESS_GREEN,
  pysanantonio: PYSA_COLORS.yellow,
}

/** Everything the graphic draws from disk, loaded once. */
export async function socialAssets() {
  const [s, agLock, pysa] = await Promise.all([
    stickers(),
    png("og", "conferences", "ag-lock.png"),
    png("og", "conferences", "pysa-mascot.png"),
  ])
  return { s, agLock, pysa }
}

type Assets = Awaited<ReturnType<typeof socialAssets>>

/** The hosts' logos in the 1080 × 660 art box: one large and centred, two or three stepped and tilted. */
function hostArt(hosts: SocialHost[]) {
  const n = Math.min(hosts.length, 3)
  const base = n === 1 ? 480 : n === 2 ? 340 : 290
  const dims = hosts.slice(0, 3).map((h) => (h.aspect >= 1.6 ? { w: Math.round(base * 1.45), h: Math.round(base * 0.8) } : { w: base, h: base }))
  const place = (i: number) => {
    const { w, h } = dims[i]
    if (n === 1) return { left: (1080 - w) / 2, top: (620 - h) / 2 + 20, rotate: -4 }
    if (n === 2) return i === 0 ? { left: 90, top: 70, rotate: -6 } : { left: 1080 - 90 - w, top: 620 - 40 - h, rotate: 5 }
    return [
      { left: 70, top: 60, rotate: -6 },
      { left: 1080 - 70 - w, top: 110, rotate: 5 },
      { left: (1080 - w) / 2, top: 620 - 20 - h, rotate: -2 },
    ][i]
  }
  return (
    <>
      {hosts.slice(0, 3).map((h, i) => {
        const p = place(i)
        return (
          <LogoSticker
            key={h.name}
            src={h.logo}
            size={dims[i].w}
            height={dims[i].h}
            style={{ left: p.left, top: p.top, transform: `rotate(${p.rotate}deg)` }}
          />
        )
      })}
    </>
  )
}

/** A conference's own art, for an event carrying its brand. */
function brandArt(brand: string, a: Assets) {
  if (brand === "the-model")
    return (
      <>
        <ModelMascot size={420} style={{ left: 330, top: 150, transform: "rotate(5deg)" }} />
        <ModelMascot size={200} style={{ left: 120, top: 90, transform: "rotate(-8deg)" }} />
        <ModelMascot size={160} style={{ left: 800, top: 70, transform: "rotate(10deg)" }} />
      </>
    )
  if (brand === "access-granted")
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={a.agLock} width={430} height={608} alt="" style={{ position: "absolute", left: 325, top: 40 }} />
  if (brand === "pysanantonio")
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={a.pysa} width={640} height={554} alt="" style={{ position: "absolute", left: 220, top: 70, transform: "rotate(-4deg)" }} />
  return null
}

function devsaArt(a: Assets) {
  return (
    <>
      <Sticker src={a.s.markColor} kind="markColor" width={560} style={{ left: 240, top: 80, transform: "rotate(-5deg)" }} />
      <Sticker src={a.s.prompt} kind="prompt" width={260} style={{ left: 90, top: 380, transform: "rotate(7deg)" }} />
      <Sticker src={a.s.tv} kind="tv" width={170} style={{ left: 800, top: 380, transform: "rotate(-8deg)" }} />
    </>
  )
}

export function EventSocial({ p, a }: { p: SocialProps; a: Assets }) {
  const accent = (p.brand && ACCENT[p.brand]) || LOGO_COLORS.pink
  const art =
    (p.brand && brandArt(p.brand, a)) || (!p.official && p.hosts.length ? hostArt(p.hosts) : devsaArt(a))

  const len = p.title.length
  // Sized by length, then capped so the longest word fits the 920px between the paddings: a title with no
  // spaces can't wrap. Geist Bold at this tracking measures about 0.78em a character.
  const longestWord = Math.max(...p.title.split(/\s+/).map((w) => w.length), 1)
  const titleSize = Math.min(len <= 20 ? 104 : len <= 36 ? 88 : len <= 56 ? 72 : 60, Math.floor(920 / (longestWord * 0.78)))
  const dateSize = p.date.length <= 26 ? 56 : 44

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", backgroundColor: "#0a0a0a", fontFamily: "Geist Sans" }}>
      <div style={{ display: "flex", position: "relative", height: 660 }}>{art}</div>

      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "flex-end", padding: "0 80px 72px" }}>
        {p.eyebrow ? (
          <span
            style={{
              fontFamily: "Geist Mono",
              fontSize: 30,
              fontWeight: 500,
              color: "#d4d4d8",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              lineHeight: 1.3,
              maxWidth: 920,
            }}
          >
            {p.eyebrow}
          </span>
        ) : null}
        <span
          style={{
            marginTop: 18,
            fontSize: titleSize,
            fontWeight: 700,
            color: "#ffffff",
            lineHeight: 1.0,
            letterSpacing: "-0.035em",
            maxWidth: 920,
            ...(/\s/.test(p.title.trim()) ? { textWrap: "balance" as const } : {}),
          }}
        >
          {p.title}
        </span>
        <span style={{ marginTop: 22, fontFamily: "Geist Serif", fontSize: dateSize, color: "#a1a1aa", lineHeight: 1.08, letterSpacing: "-0.02em", maxWidth: 920 }}>
          {p.date || "Date to be announced"}
        </span>
        {p.time ? <span style={{ marginTop: 10, fontSize: 38, fontWeight: 700, color: "#ffffff", letterSpacing: "-0.01em" }}>{p.time}</span> : null}
        <span style={{ marginTop: 16, fontSize: 32, color: "#d4d4d8", lineHeight: 1.35, maxWidth: 920 }}>{p.place}</span>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 40 }}>
          {/* One mono line: "RSVP at" in the muted grey, the address in white with its path in the accent.
              "RSVP at" was set in the sans beside the mono address and read as two pieces. */}
          <span style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 32, fontWeight: 500, color: "#ffffff" }}>
            {p.unlisted ? (
              "Private event"
            ) : (
              <>
                {p.registers ? <span style={{ color: "#a1a1aa", whiteSpace: "pre" }}>RSVP at </span> : null}
                devsa.community<span style={{ color: accent }}>/events</span>
              </>
            )}
          </span>
          {p.official ? <span /> : <MarkSticker src={a.s.mark} style={{ position: "relative", transform: "rotate(5deg)" }} />}
        </div>
      </div>
    </div>
  )
}
