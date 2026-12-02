import type { Conference } from "@/data/conferences"

/**
 * What was on at More Human Than Human, for the afternoon's intro line (ConferenceLineup). This was a row of
 * three large facts above the lineup until December 2026.
 */
export function moreHumanSummary(conference: Conference): string | undefined {
  const n = conference.sessions?.length ?? 0
  return n ? `${n} sessions` : undefined
}
