import { getConference } from "@/data/conferences"

/** "Joshua Collins and Michael Smith, moderated by Katherine Rico" as its three people; who powered a talk isn't one. */
export const sessionPeople = (line = "") =>
  line
    .replace(/, powered by .*$/, "")
    .replace(/, Ph\.D\./g, "")
    .split(/, moderated by | and |, /)
    .map((n) => n.trim())
    .filter(Boolean)
    .map((name) => ({ "@type": "Person", name }))

/**
 * A conference's talks as schema.org Events, from the running order its page shows (data/conferences.ts), so a search for
 * a speaker can find the conference. For the three that give one afternoon start time ("1:10 PM"); anything else, like a
 * village open all afternoon, is left out.
 */
export function sessionEvents(key: string, date: string, offset: string, location: object) {
  return (getConference(key)?.sessions ?? []).flatMap((s) => {
    const time = /^(\d{1,2}):(\d{2}) PM$/.exec(s.time ?? "")
    if (!time) return []
    const performer = sessionPeople(s.people)
    return [
      {
        "@type": "Event",
        name: s.title,
        startDate: `${date}T${(Number(time[1]) % 12) + 12}:${time[2]}:00${offset}`,
        location,
        ...(performer.length && { performer }),
      },
    ]
  })
}
