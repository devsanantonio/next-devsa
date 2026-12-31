"use client"

import { useSyncExternalStore } from "react"
import { DREAMTECH_DAYS } from "@/data/dreamtech/schedule-2027"
import { DREAMTECH_BEGINS, DREAMTECH_OVER } from "@/lib/dreamtech-event"

const tick = (cb: () => void) => {
  const id = setInterval(cb, 10_000)
  return () => clearInterval(id)
}
const minute = () => {
  // On a developer's machine only, ?at=2027-01-20T15:00 shows the page as it will be then (San Antonio time).
  if (process.env.NODE_ENV === "development") {
    const at = new URLSearchParams(window.location.search).get("at")
    if (at) return +new Date(`${at}:00-06:00`)
  }
  return Math.floor(Date.now() / 60_000) * 60_000
}

/** The time to the minute, kept current; 0 in the served page, which can't know it. */
export const useMinute = () => useSyncExternalStore(tick, minute, () => 0)

const dayNumber = (ms: number) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(ms)) / 86_400_000

/** One line under "Pick your day": the countdown, then that it's on, then that it's over. Keeps its line while blank. */
export function DreamTechCountdown({ className }: { className?: string }) {
  const now = useMinute()
  const days = now ? dayNumber(+DREAMTECH_BEGINS) - dayNumber(now) : 0
  const text = !now
    ? "\u00a0"
    : now >= +DREAMTECH_OVER
      ? "DreamTech 2027 is over. Thanks for coming."
      : now >= +DREAMTECH_BEGINS
        ? "On now through January 29."
        : days > 1
          ? `Starts in ${days} days.`
          : days === 1 ? "Starts tomorrow." : "Starts today."
  return <p className={className}>{text}</p>
}

/** The page's last line, and the next day there is something to come to: "See you January 16." until then, then "today",
 *  "tomorrow" or the weekday. The served page says January 16, true until it begins. */
export function DreamTechSignOff() {
  const now = useMinute()
  if (now >= +DREAMTECH_OVER) return <>Thank you, San&nbsp;Antonio.</>
  if (now < +DREAMTECH_BEGINS) {
    const days = now ? dayNumber(+DREAMTECH_BEGINS) - dayNumber(now) : 2
    return <>See you {days === 0 ? "today" : days === 1 ? "tomorrow" : <span className="whitespace-nowrap">January 16</span>}.</>
  }
  // the first day whose last session hasn't ended
  const next = DREAMTECH_DAYS.find((d) => d.sessions.some((s) => +new Date(`${d.date}T${s.end}:00-06:00`) > now))!
  const away = Date.parse(next.date) / 86_400_000 - dayNumber(now)
  return <>See you {away === 0 ? "today" : away === 1 ? "tomorrow" : next.weekday}.</>
}
