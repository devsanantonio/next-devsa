import type { Conference } from "@/data/conferences"

/**
 * What was on at The Model, for the afternoon's intro line (ConferenceLineup). This was a row of four large
 * facts above the lineup until December 2026. "Sessions", not talks: several were panels.
 */
export function theModelSummary(conference: Conference): string | undefined {
  const n = conference.sessions?.length ?? 0
  return n ? `${n} sessions` : undefined
}
