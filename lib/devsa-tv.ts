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
 * The page never says "tonight" or "this Friday": a dated line is wrong the next day. Times are weekly, and an
 * episode's month is its own field.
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
  /** On TVSA now, or still to come. */
  status: "airing" | "upcoming"
  /** The episode's video on DEVSA's YouTube, once it is published; until then the card shows its desk loop. */
  youtubeId: string | null
  /** public/tv/first-session/<desk>.mp4 and -poster.webp: the graphic on the TV in the front of the desk. */
  desk: string
  /** A frame from the episode itself, for its card until the video is published (preferred over the desk loop). */
  still?: string
  /** A silent loop of the episode's people, for its card until the video is published (preferred over the still). */
  loop?: { src: string; poster: string }
  /** False keeps an episode off the page while its details are still in the file (episode 2 until January). */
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
    status: "airing",
    // The YouTube premiere, Friday 2026-12-04 at 10 AM CT (Jesse, 2026-12-03).
    youtubeId: "wIlKIybbDVQ",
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
    status: "upcoming",
    // Off the page for now (Jesse, 2026-12-03); set true when it's time to announce January.
    listed: false,
    youtubeId: null,
    desk: "desk-new-year",
    spotlight: { what: "DreamWeek San Antonio", who: "Francisco Trejo" },
    talk: { title: "Making AI adoption stick", who: "Daniel Ward", role: "Software Consultant, Lean TECHniques" },
  },
]

/** The episodes the page shows. */
export const TV_LISTED = TV_EPISODES.filter((e) => e.listed !== false)

export const tvWatchUrl = (id: string, at = 0) => `https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ""}`

export const chapterTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
