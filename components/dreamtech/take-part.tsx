"use client"

import { useEffect, useState, type ReactNode } from "react"

/**
 * /events/dreamtech's two calls in one section (Jesse, 2026-12-07: the page was too long): a switch between giving a
 * talk and bringing an org, each panel rendered on the server and only shown or hidden here. The hero's buttons link
 * to #talk and #host; both anchors sit at the top of this section, and the hash picks the panel, on load and whenever
 * it changes. The switch is two square-cornered buttons (DEVSA's buttons are rounded-lg, never pills).
 */
type Way = "talk" | "host"

export function TakePart({ talk, host }: { talk: ReactNode; host: ReactNode }) {
  const [way, setWay] = useState<Way>("talk")

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1)
      if (h === "talk" || h === "host") setWay(h)
    }
    fromHash()
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  }, [])

  const tab = (w: Way, text: string) => (
    <button
      type="button"
      role="tab"
      id={`tab-${w}`}
      aria-selected={way === w}
      aria-controls={`panel-${w}`}
      onClick={() => setWay(w)}
      className={`rounded-lg px-5 py-3 font-(family-name:--font-montserrat) text-base font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:px-6 ${
        way === w ? "bg-white text-[#14141e]" : "text-white hover:bg-white/10"
      }`}
    >
      {text}
    </button>
  )

  return (
    <div>
      {/* centred on the page's centre line, under the section's centred heading (Dec 14) */}
      <div className="flex justify-center">
        <div role="tablist" aria-label="Ways to take part" className="inline-flex gap-1 rounded-xl border border-white/15 p-1">
          {tab("talk", "Give a talk")}
          {tab("host", "Bring your org")}
        </div>
      </div>
      <div id="panel-talk" role="tabpanel" aria-labelledby="tab-talk" hidden={way !== "talk"} className="mt-10">{talk}</div>
      <div id="panel-host" role="tabpanel" aria-labelledby="tab-host" hidden={way !== "host"} className="mt-10">{host}</div>
    </div>
  )
}
