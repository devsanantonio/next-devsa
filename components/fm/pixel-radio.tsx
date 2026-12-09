/**
 * The DEVSA FM radio, the >FM mark in its pixel form, with notes rising from its antenna (December 2026).
 *
 * The same sprite as public/follow/sprite-fm.webp, drawn here as SVG rather than shown as that file, so it's
 * sharp at any size and its notes can answer the page: a few drifting up while it's quiet, a steady stream while
 * the sound is on. The grid was read cell by cell off the WebP (a 28 x 22 grid of ~6.9 px cells), because the
 * scene file it was first rendered from (xs.radio in devsa-fm's xmas-sprites.js) was trimmed out of that repo.
 * If the radio changes in the stream, change GRID here and re-render the WebPs on /follow, so the three agree.
 *
 * The white die-cut edge (A) stays: it's what makes the black body read on a black page, and it's how the
 * sprite has always looked on /follow and in the stream's stickers.
 */

const GRID = [
  "........................AAA.",
  ".......................AABA.",
  "......................AABAA.",
  ".....................AABAA..",
  "....................AABAA...",
  ".AAAAAAAAAAAAAAAAAAAACCAAAA.",
  "AADDDDDDDDDAEEEEEEEAFFFFFFAA",
  "ADGDGDGDGDDAEHEIEHEAFJFJFFFA",
  "ACCCCCCCCCCCCCCCCCCCCCCCCCCA",
  "ACKKKKKKKKKKKKKKKKKKKKKKKKCA",
  "ACKKLLKKKKKKKKKKKKKKKKKKKKCA",
  "ACKKKLLKKKKLLLLKLLKKKLLKKKCA",
  "ACKKKKLLKKKLKKKKLLLKLLLKKKCA",
  "ACKKKKKLLKKLLLKKLKLLLKLKKKCA",
  "ACKKKKLLKKKLKKKKLKKLKKLKKKCA",
  "ACKKKLLKKKKLKKKKLKKKKKLKKKCA",
  "ACKKLLKKKKKKKKKKKKKKKKKKKKCA",
  "ACKKKKKKKKKLLLLLLLLLLLLKKKCA",
  "ACKKKKKKKKKLLLLLLLLLLLLKKKCA",
  "ACKKKKKKKKKKKKKKKKKKKKKKKKCA",
  "AACCCCCCCCCCCCCCCCCCCCCCCCAA",
  ".AAAAAAAAAAAAAAAAAAAAAAAAAA.",
]

const COLOR: Record<string, string> = {
  A: "#f5f5f5", // die-cut edge
  B: "#909090", // antenna
  C: "#262626", // body
  D: "#00b2a9", // teal key
  E: "#ef426f", // pink key
  F: "#ff8200", // orange key
  G: "#007a74",
  H: "#a3284a",
  I: "#111111",
  J: "#b35a00",
  K: "#0b0b0b", // screen
  L: "#ededed", // >FM
}

/** One rect per horizontal run of a colour, so the SVG stays small. */
function runs(grid: string[]) {
  const out: { x: number; y: number; w: number; c: string }[] = []
  grid.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      let w = 1
      while (row[x + w] === ch) w++
      if (ch !== ".") out.push({ x, y, w, c: COLOR[ch] })
      x += w
    }
  })
  return out
}

const RADIO = runs(GRID)

/** The note, as on the sprite: a flag, a stem, a head. */
const NOTE = runs(["..##", "..##", "..#.", "..#.", "###.", "###."].map((r) => r.replace(/#/g, "N")))

const NOTE_COLORS = ["#00b2a9", "#ef426f", "#ff8200", "#ededed"]

/** Each note's lane: where it drifts to (in radio widths), when it starts, and its colour. */
const LANES = [
  { dx: -0.34, delay: 0, c: 0 },
  { dx: -0.08, delay: 0.55, c: 1 },
  { dx: -0.5, delay: 1.1, c: 2 },
  { dx: -0.2, delay: 1.65, c: 3 },
  { dx: -0.42, delay: 2.2, c: 1 },
  { dx: -0.02, delay: 2.75, c: 0 },
]

export function PixelRadio({ playing = false, quiet = false, className = "" }: { playing?: boolean; quiet?: boolean; className?: string }) {
  // Quiet: three notes, slow (none at all with `quiet`, for a radio that only sings while something plays). Sound
  // on: all six, quicker.
  const lanes = playing ? LANES : quiet ? [] : LANES.filter((_, i) => i % 2 === 0)
  const duration = playing ? 3.3 : 5.2
  return (
    <div className={`relative ${className}`}>
      {/* The notes rise from the antenna's tip (column 25 of 28) into the space above the radio. */}
      <div aria-hidden className="pointer-events-none absolute bottom-[96%] left-[80%] w-[16%]">
        {lanes.map((l, i) => (
          <svg
            key={`${playing}-${i}`}
            viewBox="0 0 4 6"
            shapeRendering="crispEdges"
            className="fm-note absolute bottom-0 left-0 w-[45%] opacity-0 motion-reduce:hidden"
            style={
              {
                "--fm-dx": `${l.dx * 1400}%`,
                animationDuration: `${duration}s`,
                animationDelay: `${(l.delay * duration) / 3.3}s`,
              } as React.CSSProperties
            }
          >
            {NOTE.map((r, j) => (
              <rect key={j} x={r.x} y={r.y} width={r.w} height={1} fill={NOTE_COLORS[l.c]} />
            ))}
          </svg>
        ))}
      </div>
      <svg viewBox="0 0 28 22" shapeRendering="crispEdges" className="block h-auto w-full" role="img" aria-label="The DEVSA FM radio">
        {RADIO.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width={r.w + 0.02} height={1.02} fill={r.c} />
        ))}
      </svg>
    </div>
  )
}
