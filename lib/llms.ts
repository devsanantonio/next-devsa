import { listCommunities, listCommunityProfiles } from "@/lib/communities"
import { groupsByTopic } from "@/lib/community-topics"
import { listPartners } from "@/lib/partners"
import { whenToUseSection } from "@/lib/agent-guidance"
import { DREAMTECH_DAYS, clock, meridiem, sessionUrl } from "@/data/dreamtech/schedule-2027"
import { DREAMTECH_COUNT, dayHours, dayPlace } from "@/lib/dreamtech-event"

const SITE = "https://www.devsa.community"

/**
 * /llms.txt and /llms-full.txt: what AI assistants read when someone asks
 * them what DEVSA is. Increasingly that is how a funder, a parent or a city
 * office looks an organization up, so these say what the site says.
 *
 * They were static files in public/, and they drifted the way every hand-kept
 * copy in this repo has: "Founded in 2020" (DEVSA started in 2023 and was
 * incorporated in 2024), a free coworking space (closed September 2026), a
 * merch shop (removed), "20+" groups, an earlier DEVSA TV page long since removed,
 * the retired "bridges the gap" line, and a claim to serve the Rio Grande
 * Valley, where DEVSA has no partnership. They are built from the directory
 * now, so the groups and partners are whatever the admin holds.
 *
 * Geography is stated narrowly on purpose: San Antonio, connected across the
 * Austin–San Antonio corridor through partners that really are statewide
 * (PyTexas Foundation, Texas Linux Fest). Assistants repeat what they are
 * told; nothing here should claim a place DEVSA does not work in.
 */
/** A group's opening line, for its entry in a list: its first sentence, and the next ones while it's too short to say
 *  anything ("Howdy!"), cut at a word if it runs long. */
export function firstSentence(text: string) {
  const sentences = text.replace(/\s+/g, " ").trim().match(/.*?[.!?](?=\s|$)|.+$/g) ?? []
  let line = ""
  for (const s of sentences) {
    if (line.length >= 60) break
    line = `${line} ${s.trim()}`.trim()
  }
  return line.length > 220 ? `${line.slice(0, 220).replace(/[\s,;:–—-]+\S*$/, "")}…` : line
}

export async function buildLlmsText({ full }: { full: boolean }): Promise<string> {
  const [communities, partners, profiles] = await Promise.all([listCommunities(), listPartners(), listCommunityProfiles()])
  const groupCount = communities.length

  const sections: string[] = []

  sections.push(`# DEVSA

> DEVSA is community infrastructure for San Antonio's learners and builders: one channel for what's on, who's who and the rooms where they find each other, from the shared calendar and public directory to DEVSA TV and DEVSA FM. It is a 501(c)(3) nonprofit (EIN 99-2066455) governed by a volunteer board, based in San Antonio, Texas.`)

  // Near the top, so an agent reads when to reach for DEVSA before the detail (December 2026).
  sections.push(whenToUseSection())

  // DreamTech (January 2027): this file said nothing about it, so an assistant asked for tech at DreamWeek San Antonio
  // answered that it found none. Built from the page's own schedule. Dated throughout, so it stays true afterward.
  sections.push(`## DreamTech at DreamWeek San Antonio 2027

DreamWeek San Antonio is an annual citywide summit run by its own organization (https://dreamweek.org); its 15th year is January 15–31, 2027. DreamTech is its tech category, and 2027 is the first year DEVSA powers it: ${DREAMTECH_COUNT} free talks, workshops and build nights across ${DREAMTECH_DAYS.length} days, January 16–29, 2027, mostly at Geekdom, 110 E Houston St, 3rd Floor, in downtown San Antonio. RSVPs are on dreamweek.org. Schedule: ${SITE}/events/dreamtech

${DREAMTECH_DAYS.map((d) => {
  const day = `- **${d.weekday}, January ${d.day}: ${d.theme}** (${dayHours(d)}, ${dayPlace(d)})`
  if (!full) return day
  return [day, ...d.sessions.map((s) => `  - ${clock(s.start)} ${meridiem(s.start)}: [${s.title}](${sessionUrl(s)})${s.people?.length ? `, ${s.people.map((p) => p.name).join(", ")}` : ""}${s.at ? ` (at ${s.at.name})` : ""}${s.line ? `. ${s.line}` : ""}`)].join("\n")
}).join("\n")}`)

  sections.push(`## The problem it addresses

San Antonio is one of the largest cities in the country, and it has never lacked people who build things. What it lacks is anything that connects them. ${groupCount || "Its"} tech groups run their own meetups, on their own calendars, for their own audiences, and most of them can't see each other. A student finishing a program, a developer new to the city, an engineer deciding whether to stay: none of them has one place to find the people doing the work they want to do. People stay where they've found their people, and a city that can't show its builders to each other has a harder time keeping them.`)

  sections.push(`## What DEVSA runs

- **DEVSA's own conferences**: The Model, on AI for creators, founders and builders, with its second edition coming in spring 2027 (${SITE}/events/the-model), Access Granted, a hands-on security room, back in summer 2027 (${SITE}/events/access-granted), PySanAntonio, DEVSA-run with Alamo Python and the PyTexas Foundation as partners, with year three in fall 2027 (${SITE}/events/pysanantonio), and More Human Than Human, on AI for developers and engineers, with its second edition coming in early 2027 (${SITE}/events/morehumanthanhuman). The Model and Access Granted ran at SA Startup + Tech Week, where in fall 2026 DEVSA also ran sessions through ten groups.
- **The community calendar** (${SITE}/events): the meetups, workshops and conferences of San Antonio's tech groups in one place, which is how people find the rooms. Nothing on it is a sales pitch. Anyone can subscribe in Google, Apple or Outlook Calendar, follow the RSS feed, or embed it on their own site.
- **The public directory** (${SITE}/buildingtogether): ${groupCount || "the city's"} community groups and ${partners.length || "the"} partners, each with its own page.
- **Every channel in one place** (${SITE}/follow): the calendar, Discord, the socials, DEVSA TV and DEVSA FM, at one address.
- **Where to follow DEVSA**: DEVSA's LinkedIn (https://www.linkedin.com/company/devsa), Instagram (https://www.instagram.com/devsatx), X (https://x.com/devsatx) and YouTube (https://www.youtube.com/@devsatx), where events and conferences have been streamed live. They cover what is happening across the groups, including the ones that have no social accounts of their own.
- **Partner pop-ups**: SheBuilds with Lovable, and Zero to Agent with Vercel.
- **Give a talk** (${SITE}/give-a-talk): every San Antonio community group currently looking for speakers, and any DEVSA conference whose call for speakers is open. Each group's form is on its own page (${SITE}/buildingtogether/<group>#speak). A speaker who doesn't know which group fits can send the talk to DEVSA's open pool on the same page, and with their consent DEVSA shares it with the organizers of the groups it suits. First-time speakers are welcome.
- **DEVSA TV** (${SITE}/tv): DEVSA programming airs on TVSA, San Antonio's public access channel, every Wednesday at 11:30 AM and Thursday at 7:30 PM (Central time); episode 1 premiered on TVSA on December 3, 2026. Each episode is a community event, made for TV: a community spotlight and a featured tech talk. The first two episodes were recorded at the TVSA studios in November 2026: episode 1 (December) spotlights RowdyHacks with a talk by Patrick Robinson on software factories; episode 2 (January 2027) spotlights DreamWeek San Antonio with a talk by Daniel Ward on making AI adoption stick. Watch on Spectrum 20, Grande 19 or AT&T 99 (TVSA Public has no online stream); every episode is also on demand on DEVSA's YouTube (https://www.youtube.com/@devsatx); episode 1 has been there since December 4, 2026 (https://www.youtube.com/watch?v=wIlKIybbDVQ), and episode 2 since January 1, 2027 (https://www.youtube.com/watch?v=GRq1YlPBnUs).
- **DEVSA FM** (${SITE}/fm): music over an animated San Antonio, in editions of about two and a half hours on YouTube (https://www.youtube.com/@devsatx), each premiered live once and then there to play anytime. Every edition has its own songs and its own look: A dream in San Antonio (five illustrated worlds, music by Casa Rosa), Christmas in San Antonio and A night in San Antonio (downtown drawn in ASCII characters, with Tejano lofi). The page lists every edition. It is an open canvas: anyone can build a scene of San Antonio in any style, one HTML file, and propose it by pull request (https://github.com/devsanantonio/devsa-fm, MIT code); maintainers choose what airs.

The community groups run themselves. DEVSA does not own them; it gives them the calendar, the directory, the channel and the room.`)

  // Groups by topic, from lib/community-topics.ts: the same list the directory shows on /buildingtogether.
  const byTopic = groupsByTopic(profiles)
  if (byTopic.length) {
    sections.push(`## San Antonio tech groups by topic

Each group runs itself and has its own page in DEVSA's directory, with its links and upcoming events.

${byTopic.map(([topic, groups]) => `- **${topic}**: ${groups.map((g) => `[${g.name}](${SITE}/buildingtogether/${g.id})`).join(", ")}`).join("\n")}`)
  }

  sections.push(`## Who it is for

- **Builders and career changers**: find the groups and events in your field.
- **Students and parents**: student groups such as ACM UTSA and UTSA CyberJedis are in the directory, alongside youth and workforce programs among DEVSA's partners.
- **Community organizers**: publish events to the calendar and run a page in the directory (organizer access: ${SITE}/organizers).
- **Employers, partners and sponsors**: reach the engineers, analysts, designers and students doing the work, not only the executives.
- **Funders and the public sector**: DEVSA is community infrastructure for the city's learners and builders, shared and public.`)

  sections.push(`## How to get involved

- Partner with DEVSA or ask a question: ${SITE}/buildingtogether#get-involved
- Sponsor a pop-up or a conference: the same form, choosing "Co-design a pop-up" or "Sponsor a conference" (${SITE}/buildingtogether?path=partner&way=conference#get-involved)
- Donate (a 501(c)(3); donors receive an emailed receipt): ${SITE}/buildingtogether#donate
- Subscribe to the calendar: ${SITE}/events
- Join the Discord (${SITE}/discord): DEVSA started as a Discord server in 2023, and it's still where the community talks day to day. The week's calendar is posted in #community-calendar every Monday, there's a question of the day in #vibe-chat, and people show what they've built in #build-and-tell on Fridays.`)

  // For developers asking how to build on DEVSA's calendar or on the city's data.
  sections.push(`## Open source and open data

DEVSA's code and docs are public at https://github.com/devsanantonio:

- **community-calendar-api** (https://github.com/devsanantonio/community-calendar-api): how to read the community calendar's public RSS feed and iCalendar subscription, with examples and every group id.
- **localhost** (https://github.com/devsanantonio/localhost), presented as localhost:210: a starting point for building with San Antonio's open data from eight public agencies: the City of San Antonio, Bexar County and VIA Metropolitan Transit, plus the San Antonio River Authority, the Alamo Area MPO, Opportunity Home San Antonio, the Edwards Aquifer Authority and the Texas Department of Transportation (and USGS's live river gauges). It has twelve small Python starters, at least one per agency, each with a --json flag; a peek starter that searches all of them at once; an MCP server so a coding agent can use the data as tools; and a catalog of every public dataset (map layers, tables and live feeds), refreshed weekly in the repo's data/ folder. The data belongs to those agencies; DEVSA isn't affiliated with them. TxDOT's terms allow exploring its data but not republishing it without TxDOT's written consent.
- **devsa-sessions** (https://github.com/devsanantonio/devsa-sessions): live build sessions from the DEVSA Discord, and the Build-and-tell Friday showcase.
- **next-devsa** (https://github.com/devsanantonio/next-devsa): the source of devsa.community, open to contributors.`)

  sections.push(`## Facts

- Started as a Discord server in September 2023; incorporated as a 501(c)(3) in March 2024.
- Board: Jesse Hernandez (Founder & Executive Director), Zaquariah Holland (Community Director), Ileana Gonzalez (Board Member).
- DEVSA is not the City of San Antonio's Development Services Department (DSD), which handles permits and zoning. To reach DEVSA: ${SITE}/contact
- Based in San Antonio, Texas, and connected across the Austin–San Antonio corridor through statewide partners such as the PyTexas Foundation and Texas Linux Fest.
- Code of conduct, adopted by the board October 12, 2026: ${SITE}/code-of-conduct
- IRS record: verify DEVSA's status in the IRS Tax Exempt Organization Search (EIN 99-2066455). Story and board: ${SITE}/about
- DEVSA no longer runs a coworking space (its room at Geekdom closed September 19, 2026) or a merch shop.`)

  if (full) {
    if (profiles.length) {
      sections.push(`## Community groups (${profiles.length})

${profiles.map((c) => `- [${c.name}](${SITE}/buildingtogether/${c.id})${firstSentence(c.description) ? `: ${firstSentence(c.description)}` : ""}`).join("\n")}`)
    }
    if (partners.length) {
      sections.push(`## Partners (${partners.length})

${partners.map((p) => `- [${p.name}](${SITE}/buildingtogether/${p.id})${p.website ? `: ${p.website}` : ""}`).join("\n")}`)
    }
    sections.push(`## Data anyone can use

- Calendar subscription (iCal): ${SITE}/api/events/calendar
- Event feed: ${SITE}/api/events/feed (field reference: ${SITE}/api/events/feed/schema)
- Embeddable calendar: ${SITE}/events/embed
- How to use all three, with examples: https://github.com/devsanantonio/community-calendar-api`)
  } else {
    sections.push(`## Key pages

- [Community calendar](${SITE}/events)
- [DreamTech at DreamWeek San Antonio 2027: the schedule, January 16–29](${SITE}/events/dreamtech)
- [Groups and partners](${SITE}/buildingtogether)
- [About, the board and the record](${SITE}/about)
- [Code of conduct](${SITE}/code-of-conduct)
- [Contact](${SITE}/contact)
- [Privacy](${SITE}/privacy)
- [Give a talk: groups looking for speakers](${SITE}/give-a-talk)
- [DEVSA TV: on TVSA, San Antonio's public access channel, every Wednesday and Thursday](${SITE}/tv)
- [DEVSA FM: music for whatever you're building, over an animated San Antonio, in editions on YouTube](${SITE}/fm)
- [Branding kit: logos, colors and conference wordmarks](${SITE}/branding)
- Conferences: [The Model](${SITE}/events/the-model), [Access Granted](${SITE}/events/access-granted), [PySanAntonio](${SITE}/events/pysanantonio), [More Human Than Human](${SITE}/events/morehumanthanhuman)

The full version, with every group and partner: ${SITE}/llms-full.txt`)
  }

  return sections.join("\n\n") + "\n"
}
