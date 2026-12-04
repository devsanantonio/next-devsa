import { readFile } from "node:fs/promises"
import path from "node:path"
import { LOGO_COLORS } from "@/lib/og-brand"
import { MODEL_LAVENDER } from "@/data/the-model/2026"
import { loadBrandMonoFonts, loadDisplayFonts, loadSerifFonts } from "@/lib/og-fonts"

/**
 * DEVSA's share card (December 2026), one look for the whole site, taken from /follow's card
 * (app/api/og/follow): the dark ground, the mark's three colors across the top, a sans headline with a muted
 * Geist Serif line under it, one plain sentence, the address in mono with its path in the accent, and pixel
 * stickers on the right with a white die-cut edge and a small tilt.
 *
 * It replaced two layouts: the generic card (lib/og-card.tsx: a big logo tile, a pink second line, a small
 * footer, no art) and a conference-only version of this one. The photo cards (home, about, building together)
 * and the campaign cards (follow, tv, fm) already speak this grammar and keep their own art.
 *
 * Stickers are PNGs, because Satori reads PNG, JPEG and SVG but not WebP: public/follow/og-*.png (TV, FM, the
 * color mark) and public/og/ (the alt mark with a plain white title bar, the >_ prompt, and each conference's
 * art). The alt mark is the usual DEVSA sticker: the card's top edge already carries the three colors.
 *
 * Rules kept: no date on a page's card (a dated card is wrong the day after and stays wrong for as long as the
 * link is shared; event cards are the exception, the date is their message), and no "DEVSA" wordmark beside
 * the mark.
 */

export async function stickerFonts() {
  const [serif, mono, display] = await Promise.all([loadSerifFonts(), loadBrandMonoFonts(), loadDisplayFonts()])
  // serif already carries Geist Sans; display repeats it, so keep only its Oswald faces.
  return [...serif, ...mono, ...display.filter((f) => f.name === "Oswald")]
}

/** A PNG from public/, inlined as a data URI. */
export async function png(...segments: string[]) {
  const buf = await readFile(path.join(process.cwd(), "public", ...segments))
  return `data:image/png;base64,${buf.toString("base64")}`
}

/** The site's stickers, loaded once per card. */
export async function stickers() {
  const [mark, markColor, prompt, tv, fm] = await Promise.all([
    png("og", "conferences", "mark-alt.png"),
    png("follow", "og-mark.png"),
    png("og", "prompt.png"),
    png("follow", "og-tv.png"),
    png("follow", "og-fm.png"),
  ])
  return { mark, markColor, prompt, tv, fm }
}

/** Natural sizes of the stickers above, for keeping their aspect. */
export const STICKER_SIZE = {
  mark: [276, 196],
  markColor: [276, 196],
  prompt: [320, 280],
  tv: [207, 252],
  fm: [196, 326],
} as const

/** A sticker at a width, positioned inside the art box (520 × 630). */
export function Sticker({
  src,
  kind,
  width,
  style,
}: {
  src: string
  kind: keyof typeof STICKER_SIZE
  width: number
  style: React.CSSProperties
}) {
  const [w, h] = STICKER_SIZE[kind]
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={width} height={Math.round((width * h) / w)} alt="" style={{ position: "absolute", ...style }} />
}

const MUTED = "#a1a1aa"

export function StickerCard({
  headline,
  wordmark,
  serif,
  body,
  path: urlPath = "",
  address,
  accent = LOGO_COLORS.pink,
  header,
  extra,
  art,
}: {
  /** Set in the site's sans; or pass `wordmark` for a brand's own lettering. */
  headline?: string
  wordmark?: React.ReactNode
  /** The muted serif line under the headline. */
  serif?: string
  /** One plain sentence. */
  body?: string
  /** The page's path, "/events". Shown in the accent after devsa.community. */
  path?: string
  /** Replaces the address line entirely (a private event shows no link). */
  address?: string
  accent?: string
  /** Above the headline: an event's hosts. */
  header?: React.ReactNode
  /** Under the body sentence: DEVSA TV's channel logos and numbers. */
  extra?: React.ReactNode
  /** The right-hand stickers, absolutely positioned inside a 520 × 630 box. */
  art: React.ReactNode
}) {
  // Page headlines are written to fit; group names and event titles come out of the admin and run long, so the
  // headline steps down rather than wrapping into the rest.
  const len = headline?.length ?? 0
  const size = len <= 16 ? 84 : len <= 26 ? 70 : len <= 40 ? 58 : len <= 60 ? 48 : 40
  // The address is one line: a group's page runs long, so it steps down to stay inside its column.
  const addrLen = (address ?? `devsa.community${urlPath}`).length
  const addrSize = addrLen <= 42 ? 25 : addrLen <= 50 ? 21 : 18

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        backgroundColor: "#0a0a0a",
        fontFamily: "Geist Sans",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, height: 10 }}>
        <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.teal }} />
        <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.pink }} />
        <div style={{ display: "flex", flex: 1, backgroundColor: LOGO_COLORS.orange }} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 680, padding: "10px 0 0 72px" }}>
        {header ? <div style={{ display: "flex", marginBottom: 28 }}>{header}</div> : null}
        {wordmark ??
          (headline ? (
            <span style={{ fontSize: size, fontWeight: 700, color: "#ffffff", lineHeight: 1.02, letterSpacing: "-0.035em", maxWidth: 590 }}>
              {headline}
            </span>
          ) : null)}
        {serif ? (
          <span
            style={{
              marginTop: 16,
              fontFamily: "Geist Serif",
              fontSize: 46,
              fontWeight: 400,
              color: MUTED,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              maxWidth: 590,
            }}
          >
            {serif}
          </span>
        ) : null}
        {body ? (
          <span style={{ marginTop: 26, fontSize: 24, fontWeight: 400, color: "#d4d4d8", lineHeight: 1.45, maxWidth: 570 }}>
            {body}
          </span>
        ) : null}
        {extra ? <div style={{ display: "flex", marginTop: 28 }}>{extra}</div> : null}
        <span style={{ display: "flex", marginTop: 30, fontFamily: "Geist Mono", fontSize: addrSize, fontWeight: 500, color: "#ffffff" }}>
          {address ?? (
            <>
              devsa.community<span style={{ color: accent }}>{urlPath}</span>
            </>
          )}
        </span>
      </div>

      <div style={{ display: "flex", position: "relative", flex: 1 }}>{art}</div>
    </div>
  )
}

/**
 * A group's or partner's own logo as a sticker: a dark tile (no white boxes behind a logo on a dark card; see
 * hostLogo in lib/og-event.tsx, which prepares the image) with the white die-cut edge the other stickers have.
 */
export function LogoSticker({
  src,
  size,
  height,
  style,
}: {
  src: string
  /** The tile's width; square unless `height` is given (a wide tile for a wordmark). */
  size: number
  height?: number
  style: React.CSSProperties
}) {
  const h = height ?? size
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "absolute",
        width: size,
        height: h,
        borderRadius: 28,
        backgroundColor: "#1c1c1c",
        border: "8px solid #ffffff",
        ...style,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" style={{ maxWidth: size * 0.76, maxHeight: h * 0.68, objectFit: "contain" }} />
    </div>
  )
}

/** The alt DEVSA mark sticker, at a given position and tilt (186 wide, as on the conference cards). */
export function MarkSticker({ src, style }: { src: string; style: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={186} height={132} alt="" style={{ position: "absolute", ...style }} />
}

/** The conference cards' shape: their wordmark, the serif line, one sentence and /events/<slug>. */
export function ConferenceOgCard({
  wordmark,
  serif,
  body,
  slug,
  accent,
  art,
}: {
  wordmark: React.ReactNode
  serif: string
  body: string
  slug: string
  accent: string
  art: React.ReactNode
}) {
  return <StickerCard wordmark={wordmark} serif={serif} body={body} path={`/events/${slug}`} accent={accent} art={art} />
}

const MODEL_GLYPH =
  "M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z"

/**
 * The Model's mascot, the pixel Claude Code glyph in lavender, as a sticker: a white die-cut edge drawn as a
 * stroke under the glyph, and the eyes redrawn dark because the stroke fills the glyph's eye holes.
 */
export function ModelMascot({ size, style }: { size: number; style: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="-2 2 28 21" style={{ position: "absolute", ...style }}>
      <path d={MODEL_GLYPH} fill="#ffffff" fillRule="evenodd" stroke="#ffffff" strokeWidth={2.4} strokeLinejoin="miter" />
      <path d={MODEL_GLYPH} fill={MODEL_LAVENDER} fillRule="evenodd" />
      <path d="M6 8.102h1.488v2.847H6zM16.51 8.102H18v2.847h-1.49z" fill="#0a0a0a" />
    </svg>
  )
}
