/* eslint-disable @next/next/no-img-element -- drawn by Satori, not the browser */
import { ImageResponse } from "next/og"
import { loadDreamtechFonts } from "@/lib/og-fonts"
import { eventWhenParts, hostLogo, type EventCardData } from "@/lib/og-event"
import { png } from "@/lib/og-sticker-card"
import type { DreamTechSession } from "@/data/dreamtech/schedule-2027"

/**
 * A DreamTech event's images, in the look of the banners DEVSA made for dreamweek.org: DreamWeek San Antonio's bars in
 * the corners (cropped from their partner kit's template, never redrawn), the session's headline in heavy caps, one
 * blue line, when and where, and the marks in a row (Jesse, 2026-12-30: "every dreamweek event should have the look
 * and feel of the banners we created, but in 4:5"). Two shapes: the 1080x1350 poster, and the 1200x630 link card.
 *
 * Drawn from the calendar event, not from files, so a session that moves in the admin moves on its poster too.
 */

export type DreamtechArt = {
  hook: [string, string]
  sub: string
  date: string
  time: string
  place: string
  /** After DreamWeek San Antonio's logo: DEVSA's on the days DEVSA runs, Geekdom's when it's there, then the hosts'. */
  devsa: boolean
  geekdom: boolean
  hosts: { logo: string; aspect: number }[]
}

const GROUND = "#14141e"
const BLUE = "#5ab0ea"
const SOFT = "#c7ccdb"
const TRACK = -0.035

/** Advance widths of Montserrat Black's capitals, in ems: Satori can't measure text, and the headline has to fill the
 *  width without running past it. Anything not listed counts as an average capital. */
const EM: Record<string, number> = { A: 0.806, B: 0.773, C: 0.737, D: 0.826, E: 0.673, F: 0.644, G: 0.769, H: 0.804, I: 0.35, J: 0.574, K: 0.765, L: 0.617, M: 0.954, N: 0.804, O: 0.848, P: 0.743, Q: 0.848, R: 0.745, S: 0.657, T: 0.654, U: 0.784, V: 0.786, W: 1.206, X: 0.762, Y: 0.71, Z: 0.687, "0": 0.692, "1": 0.418, "2": 0.608, "3": 0.614, "4": 0.712, "5": 0.619, "6": 0.661, "7": 0.645, "8": 0.678, "9": 0.661, " ": 0.3, ".": 0.304, ",": 0.304, ":": 0.304, "?": 0.606, "!": 0.314, "’": 0.304, "-": 0.39, "–": 0.5, "&": 0.777 }
const width = (s: string) => [...s.toUpperCase()].reduce((w, ch) => w + (EM[ch] ?? 0.75) + TRACK, 0)

/**
 * The headline's lines and size: every way of breaking it is tried and the largest type that fits the box wins, less a
 * little for uneven lines and for each extra line. The banner's own break is kept where it ends a sentence or clause.
 */
function setHook(hook: [string, string], box: { w: number; h: number; max: number; lines: number }) {
  const words = hook.join(" ").split(" ")
  const keep = /[.,:?]$/.test(hook[0]) ? hook[0].split(" ").length - 1 : -1
  let best = { lines: [...hook] as string[], size: 0, score: 0 }
  for (let mask = 0; mask < 2 ** (words.length - 1); mask++) {
    if (keep >= 0 && !(mask & (1 << keep))) continue
    const lines = words.slice(1).reduce((ls, word, i) => (mask & (1 << i) ? [...ls, word] : [...ls.slice(0, -1), `${ls[ls.length - 1]} ${word}`]), [words[0]])
    if (lines.length > box.lines) continue
    const w = lines.map(width)
    const size = Math.min(box.max, box.w / Math.max(...w), box.h / (lines.length * 0.92))
    const score = (size * (0.6 + (0.4 * Math.min(...w)) / Math.max(...w))) / 1.08 ** lines.length
    if (score > best.score) best = { lines, size: Math.floor(size), score }
  }
  return best
}

async function art() {
  const [tl, tr, bl, br, dwsa, devsa, geekdom] = await Promise.all([
    png("dreamtech", "poster", "tl.png"),
    png("dreamtech", "poster", "tr.png"),
    png("dreamtech", "poster", "bl.png"),
    png("dreamtech", "poster", "br.png"),
    png("dreamtech", "poster", "dwsa.png"),
    png("dreamtech", "devsa-alt-logo.png"),
    png("dreamtech", "poster", "geekdom.png"),
  ])
  return { tl, tr, bl, br, dwsa, devsa, geekdom }
}
type Art = Awaited<ReturnType<typeof art>>

/** Each mark scaled to sit level with the others, and the row narrowed to `room` when there are many. */
function Marks({ p, a, room, h }: { p: DreamtechArt; a: Art; room: number; h: number }) {
  const marks = [
    { src: a.dwsa, w: h * 4.57, h },
    ...(p.devsa ? [{ src: a.devsa, w: h * 1.07, h: h * 0.8 }] : []),
    ...(p.geekdom ? [{ src: a.geekdom, w: h * 2.49, h: h * 0.88 }] : []),
    ...p.hosts.slice(0, 2).map((x) => {
      const height = x.aspect > 2 ? h * 0.7 : h * 1.15
      return { src: x.logo, w: height * x.aspect, h: height }
    }),
  ]
  const gap = h * 0.45
  const total = marks.reduce((t, m) => t + m.w, 0) + (marks.length - 1) * (gap * 2 + 2)
  const k = Math.min(1, room / total)
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {marks.map((m, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center" }}>
          {i > 0 && <div style={{ width: 2, height: h * 0.8 * k, margin: `0 ${gap * k}px`, backgroundColor: "rgba(255,255,255,.35)" }} />}
          <img src={m.src} alt="" width={m.w * k} height={m.h * k} style={{ objectFit: "contain" }} />
        </div>
      ))}
    </div>
  )
}

const SHAPES = {
  poster: { w: 1080, h: 1350, top: 290, bottom: 260, box: { w: 920, h: 500, max: 190, lines: 4 }, crumb: 30, sub: 44, when: 36, marks: 62, room: 920 },
  card: { w: 1200, h: 630, top: 230, bottom: 230, box: { w: 780, h: 230, max: 120, lines: 3 }, crumb: 20, sub: 30, when: 24, marks: 46, room: 720 },
} as const

export async function dreamtechImage(p: DreamtechArt, shape: keyof typeof SHAPES, filename?: string) {
  const [a, fonts] = await Promise.all([art(), loadDreamtechFonts()])
  const s = SHAPES[shape]
  const { lines, size } = setHook(p.hook, s.box)
  const corner = (src: string, w: number, ratio: number, at: React.CSSProperties) => (
    <img src={src} alt="" width={w} height={w * ratio} style={{ position: "absolute", ...at }} />
  )
  return new ImageResponse(
    (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: GROUND, color: "#fff", fontFamily: "Montserrat", textAlign: "center" }}>
        {corner(a.tl, s.top, 572 / 480, { left: 0, top: 0 })}
        {corner(a.tr, s.top, 572 / 480, { right: 0, top: 0 })}
        {corner(a.bl, s.bottom, 513 / 480, { left: 0, bottom: 0 })}
        {corner(a.br, s.bottom, 513 / 480, { right: 0, bottom: 0 })}

        <div style={{ display: "flex", fontSize: s.crumb, fontWeight: 800, letterSpacing: "0.2em" }}>
          <span style={{ color: SOFT }}>EMPOWER</span>
          <span style={{ color: "#6e7387", margin: "0 14px" }}>→</span>
          <span style={{ color: BLUE }}>DREAMTECH</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: s.crumb * 0.9 }}>
          {lines.map((l) => (
            <span key={l} style={{ fontSize: size, fontWeight: 900, lineHeight: 0.92, letterSpacing: `${TRACK}em`, textTransform: "uppercase", whiteSpace: "nowrap" }}>{l}</span>
          ))}
        </div>
        <span style={{ marginTop: s.sub * 0.8, maxWidth: s.box.w, fontSize: s.sub, fontWeight: 700, lineHeight: 1.2, color: BLUE, justifyContent: "center", textAlign: "center", textWrap: "balance" }}>{p.sub}</span>
        {shape === "poster" ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 30, fontSize: s.when, fontWeight: 700, lineHeight: 1.35 }}>
            <span>{[p.date, p.time].filter(Boolean).join(" · ")}</span>
            <span style={{ fontWeight: 600, color: SOFT }}>{p.place}</span>
          </div>
        ) : (
          <span style={{ marginTop: 12, fontSize: s.when, fontWeight: 600, color: SOFT }}>{[p.date, p.time].filter(Boolean).join(" · ")}</span>
        )}
        <div style={{ display: "flex", marginTop: shape === "poster" ? 64 : 30 }}>
          <Marks p={p} a={a} room={s.room} h={s.marks} />
        </div>
      </div>
    ),
    {
      width: s.w,
      height: s.h,
      fonts,
      headers: {
        // The calendar shows one of these on every DreamTech card, so a rendered one is kept a few minutes at the edge.
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600",
        ...(filename ? { "Content-Disposition": `inline; filename="${filename}.png"` } : {}),
      },
    },
  )
}

/** The same, from a calendar event: its own date, time and room, and its hosts' logos. */
export async function dreamtechEventImage(event: EventCardData, session: DreamTechSession, shape: keyof typeof SHAPES, slug: string) {
  const { date, time } = eventWhenParts(event)
  const geekdom = /geekdom/i.test(event.venue ?? "")
  const logos = await Promise.all(event.hosts.filter((h) => h.id !== "geekdom").slice(0, 2).map(hostLogo))
  return dreamtechImage(
    {
      hook: session.hook,
      sub: session.sub,
      date,
      time,
      place: geekdom ? "Geekdom, 3rd Floor" : (event.venue ?? "San Antonio"),
      devsa: event.official,
      geekdom,
      hosts: logos.filter((l) => l !== null).map((l) => ({ logo: l.src, aspect: l.width / l.height })),
    },
    shape,
    slug,
  )
}
