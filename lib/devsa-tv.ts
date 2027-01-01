/**
 * DEVSA TV's schedule and episodes, in one place (December 2026), read by /tv's hero and episodes section, the
 * page's metadata and JSON-LD, and the share card. Change a time or add an episode here and every surface follows.
 *
 * Where the facts come from:
 * - Air times: TVSA's schedule as Jesse gave it (2026-12-02). Episode 1 premiered on TVSA on Thursday
 *   2026-12-03 at 7:30 PM; it airs every Wednesday at 11:30 AM and Thursday at 7:30 PM, Central time.
 * - Channels: TVSA's own page (sa.gov, the Public row). TVSA Public has no online stream, so online viewing
 *   is DEVSA's YouTube only.
 * - Each episode's spotlight, talk and chapters: its run of show and its YouTube description
 *   (~/Downloads/DEVSA-TV/, ~/Downloads/devsa-tv-ep1-youtube-title-description.txt).
 *
 * The page changes episodes by itself (2026-12-27): each episode has the moment it first airs (`airs`) and the
 * moment its video is public (`onYoutube`), and tvEpisodes() sorts them into on air, coming and earlier. So a
 * dated line ("from Wednesday, December 30") shows only while it is still ahead. Add an episode as soon as its
 * dates are set; nothing has to be edited on the day.
 */

/**
 * The two weekly slots, each a day with its own time. They were one fact, "Wed & Thu" over "11:30 AM and
 * 7:30 PM CT", which left a first-time reader to guess which time went with which day.
 */
export const TV_SLOTS = [
  { day: "Wednesdays", time: "11:30 AM" },
  { day: "Thursdays", time: "7:30 PM" },
] as const
/** The schedule as a sentence, for the lead line and descriptions. */
export const TV_SCHEDULE = "every Wednesday at 11:30 AM and Thursday at 7:30 PM"

export const TV_CHANNELS = [
  { provider: "Spectrum", logo: "/tv/spectrum-dark.svg", w: 104, h: 26, number: "20" },
  { provider: "Grande", logo: "/tv/grande-dark.svg", w: 112, h: 38, number: "19" },
  { provider: "AT&T", logo: "/tv/att-dark.svg", w: 86, h: 35, number: "99" },
] as const

export const TV_YOUTUBE = "https://www.youtube.com/@devsatx"

export type TvEpisode = {
  n: string
  /** The month it airs on TVSA. */
  when: string
  edition: string
  /** Its first airing on TVSA. It is the episode on air from then until the next one's. */
  airs: string
  /** The episode's video on DEVSA's YouTube; a scheduled premiere has its id before it can be watched. */
  youtubeId: string | null
  /** When the video can be watched: the YouTube premiere. */
  onYoutube: string | null
  /** The video's length in seconds, from YouTube, for the structured data. */
  seconds?: number
  /** public/tv/first-session/<desk>.mp4 and -poster.webp: the graphic on the TV in the front of the desk. */
  desk: string
  /** A frame from the episode itself, for its card until the video is published (preferred over the desk loop). */
  still?: string
  /** A silent loop of the episode's people, for its card until the video is published (preferred over the still). */
  loop?: { src: string; poster: string }
  /** False keeps an episode off the page while its details are still in the file. */
  listed?: boolean
  /** `about`: one plain sentence, from the episode's YouTube description, shown under the hero. */
  spotlight: { what: string; who: string; about?: string }
  talk: { title: string; who: string; role: string; about?: string }
  hosts?: string
  /** From the YouTube description: [seconds, title]. */
  chapters?: [number, string][]
}

export const TV_EPISODES: TvEpisode[] = [
  {
    n: "01",
    when: "December 2026",
    edition: "Holiday edition",
    airs: "2026-12-03T19:30:00-06:00",
    // The YouTube premiere, Friday 2026-12-04 at 10 AM CT (Jesse, 2026-12-03).
    youtubeId: "wIlKIybbDVQ",
    onYoutube: "2026-12-04T10:00:00-06:00",
    seconds: 1162,
    desk: "desk-christmas",
    still: "/tv/hero/episode-1-still.webp",
    loop: { src: "/tv/hero/episode-1-loop.mp4", poster: "/tv/hero/episode-1-loop-poster.webp" },
    spotlight: {
      what: "RowdyHacks",
      who: "Alekzander Brysch",
      about: "ACM UTSA's student-run hackathon: more than 400 students, and 100 projects submitted this year.",
    },
    talk: {
      title: "What is a Software Factory?",
      who: "Patrick Robinson",
      role: "Staff Engineer, Lean TECHniques",
      // From Patrick's own slides in the episode: "Code isn't the bottleneck", "Repeatable process. Agents.
      // Guardrails." and "Pick one workflow. Automate it."
      about: "Code isn't the bottleneck anymore. Agents and guardrails, one automated workflow at a time.",
    },
    hosts: "Jesse Hernandez and Zaquariah Holland",
    chapters: [
      [0, "Welcome to DEVSA TV"],
      [28, "How DEVSA started"],
      [163, "Community infrastructure"],
      [190, "One channel to follow"],
      [214, "Every group, one directory and one calendar"],
      [240, "DEVSA's four conferences"],
      [415, "Community spotlight: ACM UTSA and RowdyHacks"],
      [561, "Featured talk: What is a software factory?"],
      [1118, "Thanks, and December on the calendar"],
    ],
  },
  {
    n: "02",
    when: "January 2027",
    edition: "New Year edition",
    airs: "2026-12-30T11:30:00-06:00",
    // The YouTube premiere, Friday 2027-01-01 at 10:15 AM CT, as scheduled on YouTube.
    youtubeId: "GRq1YlPBnUs",
    onYoutube: "2027-01-01T10:15:00-06:00",
    seconds: 1079,
    desk: "desk-new-year",
    loop: { src: "/tv/hero/episode-2-loop.mp4", poster: "/tv/hero/episode-2-loop-poster.webp" },
    spotlight: {
      what: "DreamWeek San Antonio",
      who: "Francisco Trejo",
      about: "January 15–31, 2027: fifteen categories of events across the city, and this year's theme, Connections.",
    },
    talk: {
      title: "Making AI adoption stick",
      who: "Daniel Ward",
      role: "Software Consultant, Lean TECHniques",
      about: "AI amplifies whatever your team already does. Four ways to make it help: permission, practices, patterns and performance.",
    },
    hosts: "Jesse Hernandez and Zaquariah Holland",
    chapters: [
      [0, "Welcome to DEVSA TV"],
      [32, "What DEVSA does"],
      [75, "Every group, one directory and one calendar"],
      [109, "Community spotlight: DreamWeek San Antonio"],
      [230, "Featured talk: Making AI adoption stick, with Daniel Ward"],
      [348, "What DORA measures, and why it matters for AI"],
      [460, "Permission: a clear AI policy, budget and time"],
      [578, "Practices: AI is an amplifier"],
      [663, "Patterns: how to use AI well"],
      [851, "Performance: is AI actually helping?"],
      [915, "Recap, and what to try today"],
      [988, "Thanks, and January on the calendar"],
    ],
  },
]

/** The episodes the page shows. */
export const TV_LISTED = TV_EPISODES.filter((e) => e.listed !== false)

/** The episodes by where they are right now: the one on air, the ones coming (soonest first), and earlier ones (newest first). */
export function tvEpisodes(now = new Date()) {
  const byDate = [...TV_LISTED].sort((a, b) => Date.parse(a.airs) - Date.parse(b.airs))
  const aired = byDate.filter((e) => Date.parse(e.airs) <= now.getTime())
  return {
    onAir: aired.at(-1),
    coming: byDate.slice(aired.length),
    earlier: aired.slice(0, -1).reverse(),
    /** Whether the episode's video can be watched yet. */
    watchable: (e: TvEpisode) => Boolean(e.youtubeId && e.onYoutube && Date.parse(e.onYoutube) <= now.getTime()),
  }
}

/** "Friday, January 1 at 10:15 AM", in San Antonio. */
export const tvDate = (iso: string) => {
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", ...o }).format(new Date(iso))
  return `${part({ weekday: "long", month: "long", day: "numeric" })} at ${part({ hour: "numeric", minute: "2-digit" }).replace(/\s/g, " ")}`
}

/** "Fri, 10:15 AM", for the hero's schedule bar. */
export const tvDateShort = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "2-digit" }).format(new Date(iso)).replace(/\s+/g, " ").replace(/^(\w+),? /, "$1, ")

export const tvWatchUrl = (id: string, at = 0) => `https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ""}`

export const chapterTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
