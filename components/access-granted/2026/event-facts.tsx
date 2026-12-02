import type { Conference } from "@/data/conferences"

/**
 * What was on at Access Granted, for the afternoon's intro line (ConferenceLineup). This was a row of four
 * large facts above the lineup until December 2026; the date, hours and room now come from the conference
 * data in that one line, and only the count needs this page's knowledge: the lockpicking village ran all
 * afternoon rather than in a slot, so it is named beside the talk count instead of counted as one.
 */
export function accessGrantedSummary(conference: Conference): string | undefined {
  const sessions = conference.sessions ?? []
  const talks = sessions.filter((s) => !/village/i.test(s.title)).length
  const village = sessions.some((s) => /village/i.test(s.title))
  if (!talks) return undefined
  return `${talks} talks${village ? " and a lockpicking village" : ""}`
}
