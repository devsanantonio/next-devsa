/**
 * More Human Than Human's copy and partners, shared by the page and its share
 * card so the two say the same thing.
 *
 * The positioning is deliberately the developer half of DEVSA's pair of AI
 * conferences: The Model is AI for creators and creatives; this one is AI for
 * the developers and engineers building with it, down at the level of harnesses
 * and software factories. Someone landing on either page should be able to
 * tell within a line which of the two they came for.
 *
 * December 2026: rewritten in the same shape as The Model's lead (who it is for, then what the afternoon is),
 * so the pair reads as a pair. It was "…the people building software factories, agent harnesses and
 * everything that runs on them. When the code writes itself, the job is building what writes it." The hero,
 * the page's search description and the share card all read these two halves.
 */
export const MH_HOOK = {
  positioning: "DEVSA's AI conference for developers and engineers.",
  turn: "An afternoon of people showing how they build with AI: the agents, the software factories and the harnesses that run them.",
} as const

/**
 * The next edition (Jesse, January 1, 2027): "early 2027" until the day is set, since it could move from February, and
 * downtown rather than a room, since the conferences may outgrow Geekdom's. Once there is a date, say it here and give
 * the page's structured data a real 2027 Event, which search engines won't list without one.
 */
export const MH_NEXT = "The second edition is coming in early 2027, in downtown San Antonio."

/**
 * The partner who powered the first edition (February 2026), beside DEVSA's
 * own mark. Labeled by edition on the page: the conference is DEVSA's, and the
 * next one is open to others. 434 MEDIA's mark is black on transparent; the
 * white copy in public/partners is the same artwork for this dark page.
 */
export const MH_ORGANIZERS = [
  {
    name: "DEVSA",
    href: "https://www.devsa.community/",
    logo: "/access-granted/orgs/devsa.png",
    heightClass: "h-9 sm:h-10",
  },
  {
    name: "434 MEDIA",
    href: "https://www.434media.com/",
    logo: "/partners/434-media-white.png",
    heightClass: "h-8 sm:h-9",
  },
] as const
