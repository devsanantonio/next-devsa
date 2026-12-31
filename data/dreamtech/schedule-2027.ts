/**
 * DreamTech 2027, session by session: the one list /events/dreamtech reads. DEVSA's six days at Geekdom, plus the
 * .NET event on the 16th, and the events other hosts booked before DEVSA joined (January 22, 23 and 29), in one program
 * with each host credited (Jesse, 2026-12-30).
 *
 * RSVPs happen on dreamweek.org, never here, so every session carries its own listing's address. Only confirmed
 * sessions with a live listing belong in this file. A session that is still being worked out stays off until it is
 * confirmed; nothing here says "coming soon". Full descriptions stay on dreamweek.org.
 * Times are San Antonio time, 24-hour.
 */

export const DWSA_EVENT = "https://dreamweek.org/event/"

export const DREAMTECH_SCHEDULE_TOPICS = [
  // two, not one "AI and agents": that held 28 of the 53 (Jesse, 2026-12-30)
  { key: "build", label: "Building with AI" },
  { key: "work", label: "AI at work" },
  { key: "security", label: "Security and cloud" },
  { key: "creative", label: "Creative and games" },
  { key: "careers", label: "Careers and community" },
] as const
export type DreamTechTopic = (typeof DREAMTECH_SCHEDULE_TOPICS)[number]["key"]

/** `photo` is a file in public/dreamtech/faces (transparent, black and white, faces the same size); without one the page shows initials. */
export type DreamTechPerson = { name: string; photo?: string }
export type DreamTechSession = {
  start: string
  end: string
  title: string
  people?: DreamTechPerson[]
  org?: string
  /** Who runs it, when it isn't DEVSA. */
  host?: string
  /** Where, when it isn't Geekdom. */
  at?: { name: string; street: string; postal: string }
  /** What you get out of it, in one sentence of at most 120 characters, from its dreamweek.org listing. Also the
   *  calendar event's summary, which the Monday Discord post uses. */
  line: string
  /** Longer than `line`, where the page has more to say. */
  note?: string
  /** A second link under the row, to read more somewhere other than the listing. */
  more?: { label: string; url: string }
  topics: DreamTechTopic[]
  /** The listing's address on dreamweek.org, after /event/. */
  slug: string
  /** The session's poster (lib/og-dreamtech.tsx): the headline and blue line of its banner on dreamweek.org. */
  hook: [string, string]
  sub: string
}
export type DreamTechDay = {
  key: string
  date: string
  weekday: string
  day: number
  /** The day's headline and theme: DEVSA's six as their posters have them. */
  hook: string
  theme: string
  sessions: DreamTechSession[]
}

const p = (name: string, photo?: string): DreamTechPerson => ({ name, photo })
const openHouse = (slug: string): DreamTechSession => ({
  start: "10:00", end: "12:00", title: "Connections: Open House", note: "Step inside Geekdom Club, a members’ community for San Antonio’s founders and builders. See the third-floor clubhouse, meet the people who work there, and learn about its socials, build sessions and tech talks.",
  more: { label: "About Geekdom Club", url: "https://www.geekdom.com/club" }, topics: ["careers"], slug,
  line: "See the third-floor clubhouse and learn about its socials, build sessions and tech talks.", hook: ["Connections:", "Open House."], sub: "Step inside Geekdom Club. Meet the builders.",
})
const afterHours = (slug: string): DreamTechSession => ({
  start: "18:00", end: "20:00", title: "Connections: After Hours", line: "Meet the day’s speakers and the people who came to hear them.", topics: ["careers"], slug,
  hook: ["Connections:", "After Hours."], sub: "Meet the speakers. Stay for the conversation.",
})

const radius = { name: "The Radius Center", street: "106 Auditorium Circle", postal: "78205" }

export const DREAMTECH_DAYS: DreamTechDay[] = [
  {
    key: "jan-16", date: "2027-01-16", weekday: "Saturday", day: 16, hook: "What’s new?", theme: ".NET 11 and C# 15",
    sessions: [
      { start: "12:00", end: "14:00", title: "What’s New in .NET 11", org: "San Antonio .NET User Group", line: "What changed in .NET 11 and C# 15, what matters for your team, and when to upgrade.", topics: ["build", "security"],
        slug: "whats-new-in-net-11", hook: ["What’s new", "in .NET 11."], sub: "The San Antonio .NET User Group on C# 15, AI and upgrading" },
    ],
  },
  {
    key: "jan-19", date: "2027-01-19", weekday: "Tuesday", day: 19, hook: "Put agents to work.", theme: "AI and agents",
    sessions: [
      openHouse("connections-open-house"),
      { start: "12:15", end: "12:45", title: "The New Land Grab: Stake Your Claim in the Intelligence Economy", people: [p("Vincent Oliver", "vincent-oliver")], line: "Why the next land grab is owning one problem, and the data nobody else has.", topics: ["work"],
        slug: "the-new-land-grab-stake-your-claim-in-the-intelligence-economy", hook: ["The new", "land grab."], sub: "Vincent Oliver on staking your claim in the intelligence economy" },
      { start: "12:50", end: "13:35", title: "Your AI Is Underemployed", people: [p("Mayank Gohil", "mayank-gohil"), p("Mihir Shah", "mihir-shah")], org: "Learn2AI", line: "For people who already use AI: five shifts that move it from quick answers to real work.", topics: ["work"],
        slug: "your-ai-is-underemployed", hook: ["Your AI is", "underemployed."], sub: "Mayank Gohil and Mihir Shah, Learn2AI" },
      { start: "13:40", end: "14:25", title: "A Bit of Quantum Computing Truth", people: [p("Bill Gonzalez", "bill-gonzalez")], org: "Quantum Realm Computing and Webhead", line: "What’s real, what’s hype, and what still has to be figured out before quantum is practical.", topics: ["security"],
        slug: "a-bit-of-quantum-computing-truth", hook: ["What’s real.", "What’s hype."], sub: "A Bit of Quantum Computing Truth, with Bill Gonzalez" },
      { start: "14:45", end: "15:30", title: "Architectures for Your AI Agent", people: [p("Paul Bailey", "paul-bailey")], line: "There’s more than one way to structure the software around an AI agent. A survey of your options.", topics: ["build"],
        slug: "architectures-for-your-ai-agent", hook: ["Architectures for", "your AI agent."], sub: "With Paul Bailey" },
      { start: "15:35", end: "15:45", title: "Who Has the Job? Lessons From Building a Local Agent Network", people: [p("Jared Hull", "jared-hull")], org: "Eellos", line: "A 10-minute talk on running AI agents that share work without losing track of it.", topics: ["build"],
        slug: "who-has-the-job-lessons-from-building-a-local-agent-network", hook: ["Who has", "the job?"], sub: "Jared Hull on building a local agent network" },
      // The listing's working title isn't confirmed by Joel, so the page doesn't print it.
      { start: "15:50", end: "16:35", title: "AI That Works After the Demo", people: [p("Joel Grus", "joel-grus")], line: "A principal AI engineer at CPS Energy on building AI that holds up in real work.", topics: ["build"],
        slug: "ai-that-works-after-the-demo", hook: ["AI that works", "after the demo."], sub: "A talk by Joel Grus" },
      { start: "16:40", end: "17:10", title: "An AI Agent Just Graduated From College. Should We Be Worried About Who Gets Hired Next?", people: [p("Dr. Stacy Ybarra Evans", "stacy-ybarra-evans")], org: "Our Lady of the Lake University", line: "What does a degree certify when AI agents can do the coursework? With a live demo.", topics: ["work", "careers"],
        slug: "an-ai-agent-just-graduated-from-college-should-we-be-worried-about-who-gets-hired-next", hook: ["An AI agent just", "graduated from college."], sub: "Dr. Stacy Ybarra Evans on who gets hired next" },
      { start: "17:15", end: "18:00", title: "Be More Ambitious with AI", people: [p("Patrick Robinson", "patrick-robinson")], org: "Alamo Agents", line: "How the right guardrails let you ask AI for bigger things, with demos.", topics: ["build"],
        slug: "be-more-ambitious-with-ai", hook: ["Be more ambitious", "with AI."], sub: "With Patrick Robinson of Alamo Agents" },
      afterHours("connections-jan-19"),
    ],
  },
  {
    key: "jan-20", date: "2027-01-20", weekday: "Wednesday", day: 20, hook: "Build it to hold.", theme: "Security, cloud and trust",
    sessions: [
      openHouse("connections-jan-20"),
      { start: "12:50", end: "13:35", title: "Buy Me Dinner, First: A Look at the ILOVEYOU Malware", people: [p("Dante Moreno", "dante-moreno")], org: "DEF CON Group San Antonio", line: "The love letter that hit over 10 percent of the internet in 2000, and what it still teaches.", topics: ["security"],
        slug: "buy-me-dinner-first-a-look-at-the-iloveyou-malware", hook: ["Buy me dinner,", "first."], sub: "Dante Moreno on the ILOVEYOU malware" },
      { start: "13:45", end: "14:20", title: "Agentic AI Governance: Is It Possible to Govern Agents That Don’t Want to Be Governed?", people: [p("Dirce E. Hernandez", "dirce-hernandez")], line: "Can our rules and oversight hold up when AI agents stop doing what we expect?", topics: ["work", "security"],
        slug: "agentic-ai-governance-is-it-possible-to-govern-agents-that-dont-want-to-be-governed", hook: ["Agentic AI", "governance."], sub: "Dirce E. Hernandez on agents that don’t want to be governed" },
      { start: "14:30", end: "15:00", title: "Your Company Is Ready for AI… or Is It?", people: [p("David Gremillion")], line: "AI governance and safety at work: protecting your people and your company.", topics: ["work"],
        slug: "your-company-is-ready-for-ai-or-is-it", hook: ["Your company is ready", "for AI... or is it?"], sub: "David Gremillion on AI governance and safety at work" },
      { start: "15:20", end: "15:50", title: "Learning to Thrive in the Age of AI", people: [p("Ben Mickens", "ben-mickens")], org: "Northwest Vista College", line: "Five skills that help you adapt and keep learning as AI changes how we work and live.", topics: ["work", "careers"],
        slug: "learning-to-thrive-in-the-age-of-ai", hook: ["Learning to thrive", "in the age of AI."], sub: "Ben Mickens on five skills that matter even more now" },
      { start: "15:55", end: "16:25", title: "DevTestOps: A Systems Approach to Infrastructure as Code Testing", people: [p("Ben Albrecht", "ben-albrecht")], line: "Test the code behind your servers and systems before attackers find the weak spots.", topics: ["security"],
        slug: "devtestops-a-systems-approach-to-infrastructure-as-code-testing", hook: ["Break it before", "they do."], sub: "DevTestOps: testing Infrastructure as Code, with Ben Albrecht" },
      afterHours("connections-jan-20-2"),
    ],
  },
  {
    key: "jan-21", date: "2027-01-21", weekday: "Thursday", day: 21, hook: "Humans in the loop.", theme: "Creative AI and product",
    sessions: [
      openHouse("connections-jan-21"),
      { start: "12:15", end: "13:00", title: "What If the Next Big Tech Revolution Isn’t AI?", people: [p("Minakshi Das", "minakshi-das")], line: "What technology can learn from nature, with time for your questions.", topics: ["careers"],
        slug: "what-if-the-next-big-tech-revolution-isnt-ai", hook: ["What if the next", "revolution isn’t AI?"], sub: "Minakshi Das on what technology can learn from nature" },
      { start: "13:10", end: "13:55", title: "Business Models for the Agentic Web", people: [p("Ben Hodge", "ben-hodge")], org: "Eevet", line: "How businesses can earn a living online when AI agents do the browsing for us.", topics: ["work"],
        slug: "business-models-for-the-agentic-web", hook: ["Business models for", "the agentic web."], sub: "A talk by Ben Hodge" },
      { start: "14:05", end: "14:35", title: "Building Audio Plugins From a Game Engine", people: [p("Werner Mendizabal", "werner-mendizabal")], org: "TecunHuman", line: "Build a synthesizer in the Godot game engine and turn it into a music plugin, no C++ needed.", topics: ["creative"],
        slug: "building-audio-plugins-from-a-game-engine-making-instruments-in-godot", hook: ["Building audio plugins", "from a game engine."], sub: "Werner Mendizabal on building instruments in Godot" },
      { start: "14:45", end: "15:30", title: "Pulling the Strings: A Blender Rig Behind an AI Face", people: [p("Roger Wong Won", "roger-wong")], org: "The AI Cowboys, Capture That Media", line: "Directing an AI character’s face with a 3D rig instead of a prompt.", topics: ["build", "creative"],
        slug: "pulling-the-strings-a-blender-rig-behind-an-ai-face", hook: ["Pulling", "the strings."], sub: "Roger Wong Won on a Blender rig behind an AI face" },
      { start: "15:50", end: "16:20", title: "Fly Like a Bird: The Amazing Skills of FPV Freestyle", people: [p("Louis Vela", "louis-vela")], line: "Flying drones through goggles: how to start, how it works, and learning by crashing.", topics: ["creative"],
        slug: "fly-like-a-bird-the-amazing-skills-of-fpv-freestyle", hook: ["Fly like", "a bird."], sub: "Louis Vela on FPV drone freestyle" },
      { start: "16:25", end: "17:10", title: "Click, Feel, Connect: How Everyday Technology Shapes Mental Well-Being", people: [p("Dr. Nytasia M. Hicks", "tasia-hicks")], org: "Data Well Technologies", line: "How everyday technology influences our stress, trust and connection with others.", topics: ["careers"],
        slug: "click-feel-connect-how-everyday-technology-shapes-mental-well-being", hook: ["Click, feel,", "connect."], sub: "Dr. Nytasia M. Hicks on technology and mental well-being" },
      { start: "17:15", end: "18:00", title: "AI Needs Receipts: Can Blockchain Restore Trust?", people: [p("Brenda Gentry", "brenda-gentry")], org: "Avalanche", line: "Proving where content came from in an age of deepfakes, and what a blockchain can’t prove.", topics: ["security"],
        slug: "ai-needs-receipts-can-blockchain-restore-trust", hook: ["AI needs", "receipts."], sub: "Brenda Gentry on whether blockchain can restore trust" },
      { start: "18:00", end: "20:00", title: "AWS re:Invent re:Cap", org: "San Antonio AWS User Group", line: "The biggest AWS re:Invent 2026 announcements, explained. All levels welcome.", topics: ["security", "build"],
        slug: "aws-reinvent-recap", hook: ["AWS re:Invent", "re:Cap."], sub: "With the San Antonio AWS User Group" },
      // no After Hours: the AWS event closes this day (Jesse, 2026-12-30)
    ],
  },
  {
    key: "jan-22", date: "2027-01-22", weekday: "Friday", day: 22, hook: "Think and connect.", theme: "The Colors of Ai, day one",
    sessions: [
      { start: "08:45", end: "18:30", title: "The Colors of Ai, Day 1: Think and Connect", host: "VODPOD MEDIA", at: radius, line: "Conversations and hands-on AI for anyone curious, no coding needed.", topics: ["work", "careers"],
        slug: "colors-of-ai-day", hook: ["The Colors", "of Ai."], sub: "Day 1: Think and Connect, with VODPOD MEDIA" },
    ],
  },
  {
    key: "jan-23", date: "2027-01-23", weekday: "Saturday", day: 23, hook: "Bring an idea.", theme: "Builders Day, and a workshop for kids and teens",
    sessions: [
      { start: "09:45", end: "15:30", title: "The Colors of Ai, Day 2: Builders Day", host: "VODPOD MEDIA", at: radius, line: "Team up, build something with AI and pitch it, no coding needed.", topics: ["build", "creative"],
        slug: "colors-of-ai-day-2", hook: ["The Colors", "of Ai."], sub: "Day 2: Builders Day, with VODPOD MEDIA" },
      { start: "11:00", end: "13:00", title: "Kids and Teens Workshop: Direct It. Build It. Ship It.", org: "Learn2AI", line: "Ages 10 to 17, about 30 spots. No coding needed. A parent or guardian registers.", topics: ["build", "careers"],
        slug: "kids-and-teens-workshop-direct-it-build-it-ship-it", hook: ["Direct it.", "Build it. Ship it."], sub: "A kids and teens workshop with Learn2AI, ages 10–17" },
    ],
  },
  {
    key: "jan-26", date: "2027-01-26", weekday: "Tuesday", day: 26, hook: "Show your work.", theme: "Governance, people and agents",
    sessions: [
      openHouse("connections-jan-26"),
      { start: "12:15", end: "13:05", title: "AI and the Forthcoming Necessity of GRC Engineering", people: [p("James Gladden", "james-gladden")], org: "GRC Engineering Club, San Antonio", line: "Why managing AI’s risks will take engineering, not just policy.", topics: ["work", "security"],
        slug: "ai-and-the-forthcoming-necessity-of-grc-engineering", hook: ["AI and GRC", "engineering."], sub: "James Gladden on governance for an autonomous world" },
      { start: "13:15", end: "13:45", title: "The Governance Stack", people: [p("Kathleen Cassell", "kathleen-cassell")], org: "Datanauts", line: "A three-layer framework for governance from the start: security, then data, then AI.", topics: ["work", "security"],
        slug: "the-governance-stack", hook: ["The governance", "stack."], sub: "Kathleen Cassell, with Datanauts" },
      { start: "13:45", end: "14:15", title: "Tech Changed. Humans Didn’t: A Slightly Honest Guide to Solving Real Problems With AI", people: [p("Sanjana Putchala", "sanjana-putchala")], org: "Datanauts", line: "A funny, honest guide to using AI to make work and life easier.", topics: ["work"],
        slug: "tech-changed-humans-didnt-a-slightly-honest-guide-to-solving-real-problems-with-ai", hook: ["Tech changed.", "Humans didn’t."], sub: "Sanjana Putchala, with Datanauts" },
      { start: "14:25", end: "14:55", title: "AI(s): Artificial Intelligence vs Actual Input", people: [p("Mohammad Rasool", "mohammad-rasool")], org: "Duable", line: "What knocking on more than 20,000 doors teaches you that AI and social media won’t.", topics: ["work"],
        slug: "ais-artificial-intelligence-vs-actual-input", hook: ["Artificial intelligence", "vs actual input."], sub: "Mohammad Rasool on what 20,000 doors can teach you" },
      { start: "15:15", end: "16:00", title: "How to Talk to Users 101", people: [p("Adrienne Palmer", "adrienne-palmer")], org: "UXSA", line: "Make better product decisions by understanding people.", topics: ["creative", "careers"],
        slug: "how-to-talk-to-users-101", hook: ["How to talk", "to users 101."], sub: "With Adrienne Palmer and UXSA" },
      { start: "16:05", end: "16:15", title: "Three AIs Agree. Are They Right?", people: [p("Mike Miller")], org: "tokiGig", line: "A 10-minute talk on tracing an AI’s answer back to its evidence.", topics: ["work"],
        slug: "three-ais-agree-are-they-right", hook: ["Three AIs agree.", "Are they right?"], sub: "Mike Miller on tracing AI answers to the evidence" },
      { start: "16:20", end: "16:50", title: "Be Free to Build Yourself: A Founder’s Methodology for Building With AI Agents", people: [p("Zaleb Tanksley")], org: "SoloDolo", line: "From the trades to software with AI agents, and the six stages that made it work.", topics: ["build", "careers"],
        slug: "be-free-to-build-yourself-a-founders-methodology-for-building-with-ai-agents", hook: ["Be free to", "build yourself."], sub: "Zaleb Tanksley on building with AI agents" },
      afterHours("connections"),
    ],
  },
  {
    key: "jan-27", date: "2027-01-27", weekday: "Wednesday", day: 27, hook: "Press start.", theme: "Partnerships, AI and games",
    sessions: [
      openHouse("connections-jan-27-2"),
      { start: "12:15", end: "13:15", title: "The Power of Partnerships", people: [p("Marcos Resendez", "marcos-resendez")], org: "434 MEDIA", line: "A workshop on finding the right partners and building collaborations that last.", topics: ["careers"],
        slug: "the-power-of-partnerships", hook: ["The power of", "partnerships."], sub: "An interactive workshop with Marcos Resendez" },
      { start: "13:25", end: "13:55", title: "From Startup to Research Lab: How I Got Johns Hopkins to Bet on My Idea", people: [p("Jacqueline Loyland", "jacqueline-loyland")], line: "A founder’s story: turning an idea into a research partnership with Johns Hopkins.", topics: ["careers"],
        slug: "from-startup-to-research-lab-how-i-got-johns-hopkins-to-bet-on-my-idea", hook: ["From startup to", "research lab."], sub: "How Jacqueline Loyland got Johns Hopkins to bet on her idea" },
      { start: "14:05", end: "14:35", title: "AI Is Making Your Bad CRM Worse: The Fast Pace of RevOps Change", people: [p("Brandon Ashton", "brandon-ashton")], org: "Inspired Altitude", line: "Why AI hurts messy customer systems, helps well-kept ones, and what a good setup can do.", topics: ["work"],
        slug: "ai-is-making-your-bad-crm-worse-the-fast-pace-of-revops-change", hook: ["AI is making your", "bad CRM worse."], sub: "Brandon Ashton on the fast pace of RevOps change" },
      { start: "16:00", end: "18:00", title: "Press Start: DJ + Build Night", line: "Bring a laptop and make a game to live music. First-timers welcome.", topics: ["creative", "careers"],
        slug: "press-start-dj-build-night", hook: ["Press", "start."], sub: "DJ + Build Night: make a game with DEVSA" },
      afterHours("connections-jan-27"),
    ],
  },
  {
    key: "jan-28", date: "2027-01-28", weekday: "Thursday", day: 28, hook: "Learn it. Build it.", theme: "Learners and builders",
    sessions: [
      openHouse("connections-jan-28"),
      { start: "12:15", end: "13:15", title: "Loop, Learn, Lasso: Deploying AI Agents That Improve Themselves", people: [p("Dr. Mike Pendleton", "mike-pendleton")], org: "The AI Cowboys", line: "Build AI agents that learn from their own work, with you approving the changes. No coding needed.", topics: ["build"],
        slug: "loop-learn-lasso-deploying-ai-agents-that-improve-themselves", hook: ["Loop, learn,", "lasso."], sub: "Deploying AI agents that improve themselves, with Dr. Mike Pendleton" },
      { start: "13:25", end: "14:10", title: "The New Creative Stack: AI Agents, MCP Assets & Unreal Pipelines", people: [p("Rick Canfield", "rick-canfield")], line: "Live demos of AI agents working with Blender, Tripo and Unreal Engine.", topics: ["build", "creative"],
        slug: "the-new-creative-stack-ai-agents-mcp-assets-unreal-pipelines", hook: ["Ship more.", "Burn less."], sub: "The New Creative Stack, with Rick Canfield" },
      { start: "15:05", end: "15:45", title: "What Big Events Do for College Students: UTSA’s Rowdy CyberCon and RowdyHacks", people: [p("Carlington Miller", "carlington-miller")], org: "ACM UTSA", line: "Carlington Miller on UTSA’s student-run security conference and hackathon.", topics: ["security", "careers"],
        slug: "what-big-events-do-for-college-students-utsas-rowdy-cybercon-and-rowdyhacks", hook: ["What big events do", "for students."], sub: "Rowdy CyberCon and RowdyHacks, with ACM UTSA" },
      { start: "15:50", end: "16:20", title: "What Happened When I Kept Showing Up: A Texas A&M University–San Antonio Student’s Story", people: [p("Adrian Cisneros", "adrian-cisneros")], org: "Texas A&M University–San Antonio", line: "How showing up at local tech events led a student to a business, research and workshops.", topics: ["careers"],
        slug: "what-happened-when-i-kept-showing-up-a-texas-am-university-san-antonio-students-story", hook: ["What happened when", "I kept showing up."], sub: "Adrian Cisneros, Texas A&M University–San Antonio" },
      { start: "17:15", end: "18:00", title: "Local Builders, Global Network", people: [p("Akilah Littlejohn", "akilah-littlejohn")], org: "Google Developer Group San Antonio", line: "Akilah Littlejohn and the group close DEVSA’s DreamTech week.", topics: ["careers"],
        slug: "google-developer-group", hook: ["Local builders,", "global network."], sub: "Google Developer Group San Antonio" },
      afterHours("connections-jan-28-2"),
    ],
  },
  {
    key: "jan-29", date: "2027-01-29", weekday: "Friday", day: 29, hook: "Tell your story.", theme: "AI for social impact",
    sessions: [
      { start: "14:00", end: "15:30", title: "Your Stories Were Grant Evidence All Along", host: "Elisa Cuellar, Storiecue Collective, with Llyas Salahud-Din, GrantAppli", line: "How the stories your community shares can strengthen your next grant proposal.", topics: ["work", "careers"],
        slug: "stories-were-grant-evidence", hook: ["Your stories were", "grant evidence."], sub: "Elisa Cuellar, Storiecue Collective, with Llyas Salahud-Din" },
    ],
  },
]

/** "Not sure where to start?": three sessions each, by slug. Picked from what the listings say about who they're for.
 *  `title` is its two lines. */
export const DREAMTECH_STARTS = [
  { title: ["New to", "tech"], line: "No technical background needed.", slugs: ["learning-to-thrive-in-the-age-of-ai", "how-to-talk-to-users-101", "what-happened-when-i-kept-showing-up-a-texas-am-university-san-antonio-students-story"] },
  { title: ["Building", "with AI"], line: "Agents, from how to structure them to how to run them.", slugs: ["architectures-for-your-ai-agent", "be-free-to-build-yourself-a-founders-methodology-for-building-with-ai-agents", "loop-learn-lasso-deploying-ai-agents-that-improve-themselves"] },
  { title: ["Here to", "meet people"], line: "Every DEVSA day opens with Open House, and most end with After Hours.", slugs: ["connections-open-house", "connections-jan-19", "press-start-dj-build-night"] },
]

const BY_SLUG = new Map(DREAMTECH_DAYS.flatMap((d) => d.sessions.map((s) => [s.slug, { ...s, day: d }] as const)))

/** The DreamTech session a calendar event is, known by its RSVP link (the listing on dreamweek.org), or null. Not a
 *  field on the record: the link is what makes it one, and an admin can't untick it by accident. */
export function dreamtechSession(rsvpUrl?: string | null) {
  if (!rsvpUrl?.startsWith(DWSA_EVENT)) return null
  return BY_SLUG.get(rsvpUrl.slice(DWSA_EVENT.length).replace(/\/.*$/, "")) ?? null
}

export const sessionUrl = (s: { slug: string }) => `${DWSA_EVENT}${s.slug}/`

/** "13:35" as "1:35". */
export const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, "0")}`
}
export const meridiem = (t: string) => (Number(t.split(":")[0]) < 12 ? "AM" : "PM")
