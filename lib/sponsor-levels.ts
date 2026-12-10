/**
 * Paid sponsors: the levels, the record, and what "active" means. Shared by the server and the admin, so it imports
 * nothing server-only.
 *
 * Sponsors pay; partners give in kind (the `partners` collection). They are kept apart so a price list never calls a
 * paying company a partner, and so a partner never shows up in a sponsor credit.
 *
 * One list drives every credit the 2027 levels promise (components/sponsor/sponsor-page.tsx): the founding sponsors'
 * footer credit and the founding list, the supporters list, the calendar sponsor's "Supported by", the event levels'
 * "Presented by", and the order of the thank-you screen at a conference, which is the order of YEAR_LEVELS.
 */

export const SPONSOR_LEVELS = [
  { id: "founding", label: "Founding sponsor", span: "year" },
  { id: "calendar", label: "Calendar sponsor", span: "year" },
  { id: "supporter", label: "Supporter", span: "year" },
  { id: "conference", label: "Conference", span: "event" },
  { id: "build-night", label: "Build night", span: "event" },
  { id: "speaker", label: "Speaker spotlight", span: "event" },
] as const

export type SponsorLevel = (typeof SPONSOR_LEVELS)[number]["id"]

export const isSponsorLevel = (v: unknown): v is SponsorLevel => SPONSOR_LEVELS.some((l) => l.id === v)
export const sponsorLevel = (id: SponsorLevel) => SPONSOR_LEVELS.find((l) => l.id === id)!
/** Levels bought for one event: the record may name it. */
export const isEventLevel = (id: SponsorLevel) => sponsorLevel(id).span === "event"

/** How many may hold a level over the same dates. Calendar is exclusive; founding is capped at six. */
export const LEVEL_LIMITS: Partial<Record<SponsorLevel, number>> = { founding: 6, calendar: 1 }

export interface SponsorRecord {
  /** Document id: lowercase, hyphenated, permanent. */
  id: string
  name: string
  logo: string
  website?: string | null
  level: SponsorLevel
  /** First and last day the sponsorship runs, YYYY-MM-DD, inclusive, in San Antonio time. */
  startDate: string
  endDate: string
  /** Event levels: the event it presents (an `events` document id), once it's on the calendar. */
  eventId?: string | null
  createdAt?: string
  updatedAt?: string
}

/** Today in San Antonio, YYYY-MM-DD, the same clock as startDate and endDate. */
export function todayInSanAntonio(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(now)
}

/** Paid up for today. Every credit except the founding list reads this. */
export function isActiveSponsor(s: Pick<SponsorRecord, "startDate" | "endDate">, today = todayInSanAntonio()): boolean {
  return s.startDate <= today && today <= s.endDate
}

/**
 * The founding list keeps a company after it stops paying ("listed for good" on the sponsor page): 2027 is the year
 * DEVSA's sponsorship began, and that stays true. So it is every founding record, whatever its dates.
 */
export const isFoundingSponsor = (s: Pick<SponsorRecord, "level">) => s.level === "founding"

/** Level order, then name: the order of the thank-you screen and of every list. */
export function bySponsorLevel(a: SponsorRecord, b: SponsorRecord): number {
  const rank = (l: SponsorLevel) => SPONSOR_LEVELS.findIndex((x) => x.id === l)
  return rank(a.level) - rank(b.level) || a.name.localeCompare(b.name)
}

/** Do two date ranges share a day? */
export const overlaps = (a: Pick<SponsorRecord, "startDate" | "endDate">, b: Pick<SponsorRecord, "startDate" | "endDate">) =>
  a.startDate <= b.endDate && b.startDate <= a.endDate

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
export const SPONSOR_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
