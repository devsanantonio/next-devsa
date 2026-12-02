import type { Conference } from "@/data/conferences"

/**
 * What was on at PySanAntonio, for the afternoon's intro line (ConferenceLineup). This was a row of four large
 * facts above the lineup until December 2026. A session with no speaker (Python Jeopardy) is named beside the
 * talk count rather than counted as a talk.
 */
export function pysaSummary(conference: Conference): string | undefined {
  const sessions = conference.sessions ?? []
  const talks = sessions.filter((s) => s.people).length
  const extras = sessions.filter((s) => !s.people).map((s) => s.title)
  if (!talks) return undefined
  return `${talks} talks${extras.length ? ` and ${extras.join(", ")}` : ""}`
}
