"use client"

import Link from "next/link"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { ArrowRight } from "lucide-react"

/**
 * The DEVSA agent in the footer's bottom-right corner (December 2026), the 8-bit one from the 404, brought to life.
 *
 * - It notices you: it waits below the footer's edge and peeks up when the footer comes into view, once a visit,
 *   then waves (after claude.dev's footer, where Claude appears only once the footer is a quarter in view).
 * - Small idle life, all CSS: it breathes (a rise and fall in pixel steps), blinks at random every 4–7 s (a lid in
 *   the body's colour drops over each button eye), and now and then waves again. The arm and the antenna are cut
 *   from the sprite into their own layers (public/footer/agent-*.webp, from public/404/devsa-agent.webp); the arm
 *   only swings outward, because inward it would open the seam where it was cut.
 * - It has something to say: click it and it hops, the antenna wobbles, and a speech bubble shows the next
 *   line, each a link: the next event on the calendar (read once, on the first click, from /api/events, which is
 *   cached), the Discord, giving a talk, finding your group. The lines are written here, not generated: it's a
 *   host, not a chatbot.
 *
 * Under reduced motion it stands still (no peek, breath, blink, wave or hop); the bubble still opens on click.
 */

type Line = { text: string; sub?: string; href: string }

const FIXED: Line[] = [
  { text: "The community talks every day.", sub: "Say hi in the Discord", href: "/discord" },
  { text: "Got a talk in you?", sub: "Give a talk", href: "/give-a-talk" },
  { text: "Every group in town, in one place.", sub: "Find your people", href: "/buildingtogether" },
]

async function nextEvent(): Promise<Line | null> {
  try {
    const res = await fetch("/api/events")
    const { events = [] } = (await res.json()) as { events?: { title?: string; slug?: string; date?: string }[] }
    const soon = Date.now() - 2 * 3600_000
    const e = events.find((x) => x.title && x.slug && x.date && new Date(x.date).getTime() >= soon)
    if (!e) return null
    const day = new Date(e.date!).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Chicago" })
    // long titles stop at a word, not inside one
    const title = e.title!.length > 34 ? `${e.title!.slice(0, 34).replace(/\s+\S*$/, "")}…` : e.title!
    return { text: `Next up: ${title}`, sub: day, href: `/events/${e.slug}` }
  } catch {
    return null
  }
}

const pixel = { imageRendering: "pixelated" as const }

/** prefers-reduced-motion, read as an external store: false on the server, live in the browser. */
const REDUCE = "(prefers-reduced-motion: reduce)"
function subscribeReduce(cb: () => void) {
  const m = matchMedia(REDUCE)
  m.addEventListener("change", cb)
  return () => m.removeEventListener("change", cb)
}

export function FooterAgent() {
  const ref = useRef<HTMLDivElement>(null)
  const still = useSyncExternalStore(subscribeReduce, () => matchMedia(REDUCE).matches, () => false)
  const [entered, setEntered] = useState(false)
  const seen = entered || still // under reduced motion it's simply there
  const [wave, setWave] = useState(0)
  const [blink, setBlink] = useState(false)
  const [hop, setHop] = useState(0)
  const [lines, setLines] = useState<Line[] | null>(null)
  const [at, setAt] = useState(-1)
  const hide = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (still) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setEntered(true)
          setTimeout(() => setWave((n) => n + 1), 750)
          io.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [still])

  // blink every 4–7 s, and wave again every 12–20 s, once it has shown up
  useEffect(() => {
    if (!seen || still) return
    let t1: ReturnType<typeof setTimeout>, t2: ReturnType<typeof setTimeout>
    const blinkLoop = () => {
      t1 = setTimeout(() => {
        setBlink(true)
        setTimeout(() => setBlink(false), 140)
        blinkLoop()
      }, 4000 + Math.random() * 3000)
    }
    const waveLoop = () => {
      t2 = setTimeout(() => {
        setWave((n) => n + 1)
        waveLoop()
      }, 12000 + Math.random() * 8000)
    }
    blinkLoop()
    waveLoop()
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [seen, still])

  async function talk() {
    if (!still) setHop((n) => n + 1)
    let all = lines
    if (!all) {
      const ev = await nextEvent()
      all = ev ? [ev, ...FIXED] : FIXED
      setLines(all)
    }
    setAt((i) => (i + 1) % all!.length)
    if (hide.current) clearTimeout(hide.current)
    hide.current = setTimeout(() => setAt(-1), 7000)
  }

  const line = lines && at >= 0 ? lines[at] : null

  return (
    <div ref={ref} className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
      <div className="page-shell flex justify-end">
        <div className="relative mr-1 md:mr-4">
          {/* the speech bubble, above and to the left of the agent */}
          <div
            role="status"
            aria-live="polite"
            className={`absolute bottom-[88%] right-[55%] mb-1 transition-all duration-150 ${line ? "pointer-events-auto translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
          >
            {line && (
              <Link
                href={line.href}
                className="group relative block w-max max-w-[16rem] rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 shadow-[0_12px_32px_-12px_rgba(0,0,0,.8)] transition-colors hover:border-neutral-700"
              >
                <span className="block text-[13px] font-medium leading-snug text-white">{line.text}</span>
                {line.sub && (
                  <span className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#ef426f] transition-colors group-hover:text-[#fbbf24]">
                    {line.sub}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                )}
                {/* the tail, pointing down at the agent */}
                <span
                  aria-hidden
                  className="absolute -bottom-[7px] right-6 h-3 w-3 rotate-45 border-b border-r border-neutral-800 bg-neutral-900 transition-colors group-hover:border-neutral-700"
                />
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={talk}
            aria-label="The DEVSA agent. Press it for something useful."
            className={`pointer-events-auto relative block aspect-[360/424] h-20 cursor-pointer transition-transform ease-out md:h-28 ${seen ? "duration-700" : "duration-0"}`}
            style={{ transform: seen ? "translateY(6%)" : "translateY(110%)" }}
          >
            {/* hop, then breathe; the layers move together */}
            <span key={hop} className={`absolute inset-0 ${hop && !still ? "animate-[agent-hop_520ms_cubic-bezier(.22,1,.36,1)]" : ""}`}>
              <span className={`absolute inset-0 ${still ? "" : "animate-[agent-breathe_3.4s_steps(1)_infinite]"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/footer/agent-body.webp" alt="" width={360} height={424} className="absolute inset-0 h-full w-full" style={pixel} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={`a${hop}`}
                  src="/footer/agent-antenna.webp"
                  alt=""
                  width={360}
                  height={424}
                  className={`absolute inset-0 h-full w-full origin-[51%_14%] ${hop && !still ? "animate-[agent-antenna_650ms_ease-out]" : ""}`}
                  style={pixel}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={`w${wave}`}
                  src="/footer/agent-arm.webp"
                  alt=""
                  width={360}
                  height={424}
                  className={`absolute inset-0 h-full w-full origin-[21.7%_59%] ${wave && !still ? "animate-[agent-wave_1.4s_ease-in-out]" : ""}`}
                  style={pixel}
                />
                {/* the eyelids: the body's teal and pink over each button eye, a dark line where they close */}
                <span
                  className={`absolute left-[31.5%] top-[27.5%] h-[11%] w-[10%] origin-top bg-[#09baa8] transition-transform duration-75 ${blink ? "scale-y-100" : "scale-y-0"}`}
                  style={{ boxShadow: "inset 0 -2px 0 #14141e" }}
                />
                <span
                  className={`absolute left-[55.3%] top-[24.8%] h-[16%] w-[15.2%] origin-top bg-[#f04d81] transition-transform duration-75 ${blink ? "scale-y-100" : "scale-y-0"}`}
                  style={{ boxShadow: "inset 0 -2px 0 #14141e" }}
                />
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
