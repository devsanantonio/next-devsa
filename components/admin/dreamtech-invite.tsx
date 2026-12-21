"use client"

import { useState } from "react"
import Image from "next/image"
import { X } from "lucide-react"
import { DREAMTECH_CLOSES_SHORT, DREAMTECH_EITHER_WEEK, DREAMTECH_LABEL, DREAMTECH_PATH, DREAMTECH_WEEKS, dreamtechCallOpen } from "@/data/dreamtech/2027"

/**
 * DreamTech's call, raised to existing organizers in their portal (December 2026). Organizers had no way to put
 * their hand up for a DEVSA programme; this is the lightest one: a banner on their Overview while the call is open,
 * and "Count us in", which sends the same host request as the DreamTech page's "Bring your org" without a form,
 * because the portal already knows who they are and which group they run. It goes to /api/get-involved as a
 * partner "host" inquiry naming DreamTech, so it lands in the Get Involved inbox beside the public ones, with the
 * same alert to DEVSA. It backs up Jesse's direct messages to organizers rather than replacing them.
 *
 * Gone once the call closes (data/dreamtech/2027.ts; the route refuses DreamTech requests then too). Dismissing it, or sending, is remembered
 * in this browser per address, so it doesn't nag.
 */

const WEEKS = [...DREAMTECH_WEEKS.map((w) => w.label), DREAMTECH_EITHER_WEEK] as const
const keyFor = (email: string) => `dreamtech-invite:${email.toLowerCase()}`

export function DreamtechInvite({ name, email, groupName }: { name: string; email: string; groupName: string }) {
  // read once, on the client: the Overview only renders after sign-in, so there is no server copy to disagree with
  const [open] = useState(() => dreamtechCallOpen())
  const [seen, setSeen] = useState<"" | "dismissed" | "sent">(() => {
    try { return (localStorage.getItem(keyFor(email)) as "dismissed" | "sent" | null) ?? "" } catch { return "" }
  })
  const [expanded, setExpanded] = useState(false)
  const [idea, setIdea] = useState("")
  const [week, setWeek] = useState("")
  const [state, setState] = useState<"idle" | "sending" | "error">("idle")

  if (!open || seen === "dismissed") return null

  const remember = (v: "dismissed" | "sent") => {
    try { localStorage.setItem(keyFor(email), v) } catch { /* private mode: it just shows again */ }
    setSeen(v)
  }

  async function send() {
    setState("sending")
    const ok = await fetch("/api/get-involved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "partner",
        way: "host",
        name: name || email,
        email,
        organization: groupName,
        title: "Organizer",
        event: week ? `${DREAMTECH_LABEL} · ${week}` : DREAMTECH_LABEL,
        message: idea.trim() || `Count ${groupName} in. (Sent from the organizer portal; no details yet.)`,
      }),
    }).then((r) => r.ok).catch(() => false)
    if (ok) remember("sent")
    else setState("error")
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900">
      <div className="flex flex-col gap-4 p-5 pr-12 sm:flex-row sm:items-start sm:gap-6 sm:p-6 sm:pr-14">
        {/* DreamWeek San Antonio's compact 2027 logo, untouched, as on the calendar's DreamTech strip */}
        <Image
          src="/dreamtech/dwsa27-15-connections-reverse.png"
          alt="DreamWeek San Antonio 2027, 15 years of connections"
          width={1200}
          height={542}
          className="h-12 w-auto flex-none self-start sm:h-14"
        />
        <div className="min-w-0 flex-1">
        <button onClick={() => remember("dismissed")} aria-label="Dismiss" className="absolute right-3 top-3 rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white">
          <X className="h-4 w-4" />
        </button>

        {seen === "sent" ? (
          <>
            <p className="text-base font-semibold text-white">{groupName} is in for DreamTech.</p>
            <p className="mt-1 text-sm text-neutral-300">We&apos;ll follow up at {email} to plan it. Once it&apos;s settled, post it from Events like any other.</p>
          </>
        ) : (
          <>
            <p className="text-base font-semibold text-white">DreamTech is open: host {groupName}&apos;s event at DreamWeek San Antonio.</p>
            <p className="mt-1 text-sm leading-relaxed text-neutral-300">
              Nine days of talks, workshops and demos downtown, January 19–29, and DEVSA has rooms at Geekdom for groups
              like yours. Raise your hand by {DREAMTECH_CLOSES_SHORT}.{" "}
              <a href={DREAMTECH_PATH} target="_blank" rel="noopener noreferrer" className="font-medium text-white underline decoration-neutral-500 underline-offset-2 hover:decoration-white">About DreamTech</a>
            </p>

            {!expanded ? (
              <button onClick={() => setExpanded(true)} className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-200">
                Count us in
              </button>
            ) : (
              <div className="mt-4 space-y-3">
                <textarea
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  rows={3}
                  maxLength={3000}
                  placeholder="What would you host? A workshop, a build night, a panel… (optional, we can work it out together)"
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-white placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none"
                />
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Which week works">
                  {WEEKS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      role="radio"
                      aria-checked={week === w}
                      onClick={() => setWeek(week === w ? "" : w)}
                      className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${week === w ? "border-white bg-white text-neutral-900" : "border-neutral-700 text-neutral-300 hover:border-neutral-500"}`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={send} disabled={state === "sending"} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-200 disabled:opacity-60">
                    {state === "sending" ? "Sending…" : "Send"}
                  </button>
                  <button onClick={() => setExpanded(false)} className="text-sm text-neutral-400 hover:text-white">Cancel</button>
                  {state === "error" && <p className="text-sm text-red-300">That didn&apos;t go through. Try again, or reply to Jesse&apos;s message.</p>}
                </div>
              </div>
            )}
          </>
        )}
        </div>
      </div>
      {/* DreamWeek San Antonio's red, blue and gold, as on the DreamTech page */}
      <div aria-hidden className="flex h-1">
        <i className="flex-1 bg-[#ee3e2e]" />
        <i className="flex-1 bg-[#0076c6]" />
        <i className="flex-1 bg-[#fbb731]" />
      </div>
    </div>
  )
}
