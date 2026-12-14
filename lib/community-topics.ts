/**
 * San Antonio's tech groups by topic, matched from each group's own name and description in the live directory.
 *
 * One list for every surface that groups them (the directory's "Find a group by topic" on /buildingtogether and
 * the topic index in /llms.txt), so the page and what assistants read can't disagree, and a group added in the
 * admin is filed with no list to keep. This is what lets "linux in san antonio" or "python in san antonio" land
 * on a group's own page.
 *
 * Patterns match whole words where a short word hides inside a longer one: "unity" is inside "community" and
 * "game" inside "engage", and before that was fixed fifteen groups were filed under game development. A group
 * sits under one topic only, the first that matches (see groupsByTopic); a topic with no groups is left out. Add a topic here when a group appears
 * that none of these describe.
 */
// The order is the order every surface lists them in (Jesse, Dec 14): AI, Linux, cybersecurity, students, game
// design, UI/UX and cloud first, then the languages and data, and the mixed-topic groups last.
export const TOPICS: [string, RegExp][] = [
  ["AI, models and agents", /\bai\b|artificial intelligence|machine learning|\bllm|agent|genai/i],
  ["Linux and open source", /linux|red hat|open source|foss/i],
  // GRC (governance, risk and compliance) is security work; the GRC Engineering Club's description never says "security".
  ["Cybersecurity", /cyber|security|owasp|def ?con|locksport|hacking|\bhackers?\b|ctf|\bgrc\b|governance, risk/i],
  // Campus chapters, wherever their subject would otherwise file them (Dec 14): students are half of who DEVSA serves,
  // and spread across the subjects the pipeline was invisible. Matched before every subject; see MATCH_FIRST.
  ["Students", /\bstudents?\b|universit|\butsa\b|tamusa|trinity|\bwgu\b/i],
  ["Game design", /\bgam(e|es|ing)\b|\bunreal\b|\bunity\b/i],
  // UI and UX only, not "design" at large (Dec 14): the word matched game design (Unreal Engine SA) and an idiom
  // ("audit-ready by design", the GRC Engineering Club). UXSA is the one group here for now.
  ["UI/UX", /\bux\b|\bui\b|user experience|user interface/i],
  ["Cloud", /\baws\b|amazon web services|google cloud|azure|cloud/i],
  ["Python", /python|pysa|\bdjango\b/i],
  [".NET and C#", /\.net|dotnet|c#/i],
  ["Ruby", /ruby|rails/i],
  ["JavaScript and the web", /javascript|typescript|react|node\.?js|web dev/i],
  ["Data", /\bdata\b|analytics|datanauts/i],
  ["Bitcoin", /bitcoin/i],
  // Community groups that host a mix of topics rather than one specialty. Their descriptions name no subject, so
  // word-matching can't find them: they are filed by id in FILED_UNDER, and this pattern matches nothing.
  ["Mixed topics", /(?!)/],
]

/** Topics matched before the rest, whatever their place in the list: a campus security club is a student group first. */
const MATCH_FIRST = ["Students"]

/**
 * Groups filed by id, for groups whose words can't place them (Jesse, Dec 14): general community groups that host
 * a mix of events. Google Developer Group covers all of Google's platforms, not cloud alone; ACM San Antonio is
 * the professional chapter (ACM UTSA, TAMUSA and Trinity are the campus ones, under Students).
 */
const FILED_UNDER: Record<string, string[]> = {
  "Mixed topics": ["acm-sa", "gdg", "geeks-and-drinks", "atc", "latinas-in-tech"],
}

/**
 * Groups kept out of a topic their own words match, by group id. Only for a group whose description lists a topic
 * among many it touches rather than one it is about: the .NET User Group covers "development, cloud, testing, game dev,
 * CI/CD, and more", which filed a .NET group under Cloud and game design, where a reader expects cloud and
 * game groups (Jesse, Dec 14). Everything else is still matched from the group's own words.
 */
const NOT_FILED_UNDER: Record<string, string[]> = {
  Cloud: ["dotnet-user-group"],
  "Game design": ["dotnet-user-group"],
}

export function groupsByTopic<T extends { name: string; description: string; id?: string }>(groups: T[]): (readonly [string, T[]])[] {
  // Each group sits under one topic (Jesse, Dec 14): a list where the same group appears twice reads as padding.
  // Filed by id first, then the MATCH_FIRST topics, then the first topic in TOPICS whose pattern its words match.
  const order = [...TOPICS.filter(([t]) => MATCH_FIRST.includes(t)), ...TOPICS.filter(([t]) => !MATCH_FIRST.includes(t))]
  const topicOf = (g: T): string | undefined => {
    const byId = g.id ? Object.keys(FILED_UNDER).find((t) => FILED_UNDER[t].includes(g.id!)) : undefined
    if (byId) return byId
    const text = `${g.name} ${g.description}`
    return order.find(([t, re]) => re.test(text) && !(g.id && NOT_FILED_UNDER[t]?.includes(g.id)))?.[0]
  }
  const filed = groups.map((g) => [g, topicOf(g)] as const)
  return TOPICS.map(([topic]) => [topic, filed.filter(([, t]) => t === topic).map(([g]) => g)] as const).filter(([, gs]) => gs.length > 0)
}

/** A short label and a URL slug per topic, for the wall's topic filter and the hero's quick links
 * (#topic-<slug> selects one). Keyed by the topic names above. */
export const TOPIC_SHORT: Record<string, { label: string; slug: string }> = {
  "Linux and open source": { label: "Linux", slug: "linux" },
  Python: { label: "Python", slug: "python" },
  ".NET and C#": { label: ".NET", slug: "dotnet" },
  Ruby: { label: "Ruby", slug: "ruby" },
  "JavaScript and the web": { label: "JavaScript", slug: "javascript" },
  "AI, models and agents": { label: "AI", slug: "ai" },
  Cybersecurity: { label: "Cybersecurity", slug: "cybersecurity" },
  Cloud: { label: "Cloud", slug: "cloud" },
  Data: { label: "Data", slug: "data" },
  // Slugs stay as they were, so /buildingtogether/topics/games and /design keep working.
  "Game design": { label: "Game design", slug: "games" },
  "UI/UX": { label: "UI/UX", slug: "design" },
  Students: { label: "Students", slug: "students" },
  Bitcoin: { label: "Bitcoin", slug: "bitcoin" },
  "Mixed topics": { label: "Mixed topics", slug: "mixed" },
}

export type TopicFilter = { name: string; label: string; slug: string; ids: string[] }

/** The topics that have groups, with their group ids, for the wall's filter and the hero. */
export function topicFilters<T extends { id: string; name: string; description: string }>(groups: T[]): TopicFilter[] {
  return groupsByTopic(groups).map(([name, gs]) => {
    const short = TOPIC_SHORT[name] ?? { label: name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") }
    return { name, ...short, ids: gs.map((g) => g.id) }
  })
}

/** DEVSA's own conferences by topic, for the topic pages: each line is the conference page's own. */
export const TOPIC_CONFERENCES: Record<string, { name: string; href: string; line: string }[]> = {
  python: [{ name: "PySanAntonio", href: "/events/pysanantonio", line: "DEVSA's Python conference, for the people writing Python in San Antonio." }],
  cybersecurity: [{ name: "Access Granted", href: "/events/access-granted", line: "DEVSA's security conference, built with San Antonio's hacker community." }],
  ai: [
    { name: "More Human Than Human", href: "/events/morehumanthanhuman", line: "DEVSA's AI conference for developers and engineers." },
    { name: "The Model", href: "/events/the-model", line: "DEVSA's AI conference for creators, founders and builders." },
  ],
}

/** A topic by its URL slug, or null. */
export function topicBySlug(slug: string): { name: string; label: string; slug: string; re: RegExp } | null {
  for (const [name, re] of TOPICS) {
    const short = TOPIC_SHORT[name]
    if (short?.slug === slug) return { name, ...short, re }
  }
  return null
}
