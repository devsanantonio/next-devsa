/**
 * The weekday prompts posted to the DEVSA Discord by /api/discord/prompts.
 *
 * Insights showed 77 weekly visitors out of ~866 members. The Monday digest was
 * the only thing that posted, and it lands in #community-calendar — nothing gave
 * anyone a reason to open #vibe-chat or #build-and-tell. These do:
 *
 *   Mon, Wed  a question of the day          → #vibe-chat
 *   Tue, Thu  a native Discord poll          → #vibe-chat
 *   Fri       Build-and-tell Friday          → #build-and-tell
 *
 * The pick is a pure function of the San Antonio date, so there is no state to
 * keep and a retried cron posts the same thing rather than skipping ahead. Two
 * questions a week through 82 is about ten months before one repeats; polls
 * run about sixteen weeks, Friday prompts sixteen. Since November 2026 each bank
 * alternates its general list with a builder list (agents, open source, open
 * data, secrets), so the crowds share the week. Seasons (SEASONS, below) take
 * over for New Year, Fiesta, Halloween and Día de los Muertos, Thanksgiving
 * week and the holidays, and pause the general banks rather than skipping
 * through them, so the order in each list is the order things post.
 *
 * Groups and partners are spoken of, never named: a post in a public channel
 * should not single one out without their say.
 *
 * Discord's poll limits, enforced by lib/discord-prompts.test.ts: question 300
 * characters, 2–10 answers, 55 characters each.
 */

export type PromptKind = 'question' | 'poll' | 'build';

export interface DiscordPoll {
  question: string;
  answers: readonly string[];
}

/**
 * "What are you into?" — one question per topic from the spotlight video and
 * the onboarding roles, so each crowd gets a day about them. They lead
 * QUESTIONS, and the rotation starts on the first of them (EPOCH, below). The
 * topic and emoji go in the post's label.
 */
export const TOPICS: readonly { emoji: string; name: string; question: string }[] = [
  { emoji: '🤖', name: 'AI & Agents', question: 'What’s one task you’ve handed to an AI agent, and how did it go?' },
  { emoji: '🔐', name: 'Security & Hacking', question: 'What’s the cleverest hack, CTF solve or lock you’ve ever picked?' },
  { emoji: '🐍', name: 'Python', question: 'What’s the most useful Python script you’ve ever written?' },
  { emoji: '🎮', name: 'Game Dev & Unity', question: 'What game would you make if you had a team and a year?' },
  { emoji: '🌐', name: 'Web & .NET', question: 'What’s the first website you ever built, and is it still online?' },
  { emoji: '☁️', name: 'Cloud & DevOps', question: 'What’s the biggest cloud bill surprise you’ve ever had?' },
  { emoji: '📊', name: 'Data', question: 'What’s the most interesting dataset you’ve ever worked with?' },
  { emoji: '🎨', name: 'Design & UX', question: 'What’s an app with a design so good it annoys you?' },
  { emoji: '🐧', name: 'Linux & Open Source', question: 'What’s in your homelab, or what would you put in one?' },
  { emoji: '🚀', name: 'Startups', question: 'What’s a startup idea you’d build if you knew it couldn’t fail?' },
];

/**
 * Questions for people building with AI agents, open source and open data: secrets and OIDC,
 * the five Before you build questions from devsanantonio/agent-patterns, software factories and
 * the harness around a model, and the workflows in the open-source eve templates (a coding agent
 * opening pull requests, incident response by hypothesis, a repo's weekly digest, a council of
 * models, memory you can edit, read-only data access, a bot that knows when to stay quiet). Each
 * is about a pattern, not a product, so every group can answer it. Grouped by theme and dealt
 * out one theme at a time, so no week is all one subject, then woven into QUESTIONS below.
 */
const BUILDER_THEMES: readonly (readonly string[])[] = [
  // Secrets, keys and OIDC
  [
    'What’s the oldest API key still working in your stack? Don’t paste it, just tell us how old.',
    'Ever committed a secret by accident? How did you find out, and what did you do next?',
    'If you could delete one long-lived key from your setup this week, which one, and what’s stopping you?',
  ],
  // Before you build (agent-patterns)
  [
    'What’s one task you do that’s 90% copy-paste and 10% judgment call? That 10% is where an agent still needs you.',
    'Would you let an AI agent send an email for you without approving it first? Where do you draw the line?',
    'Before you automate something, how would you know it worked? What would you count?',
    'Who really owns the workflow you’d automate first? A name, not “the team”.',
    'New to AI agents? What’s the one thing you’d want explained first? Someone here can help.',
  ],
  // Software factories and the harness
  [
    'Writing code got fast. What’s the slowest part of shipping for you now?',
    'What does the setup around your AI model look like: the prompts, tools and checks you’ve built up?',
    'What’s one check you’d never let an AI agent skip?',
    'If agents wrote most of your code, what would you spend your day doing instead?',
  ],
  // Workflows from the open-source agent templates
  [
    'Would you merge a pull request an AI agent opened? What would you check first?',
    'When production breaks, what’s your first hypothesis, and how do you prove or rule it out?',
    'If an agent summarized your repo’s week, what would you want it to tell you?',
    'Would you trust one AI model’s answer, or ask three and compare? When does a second opinion matter?',
    'What should an AI assistant remember about you, and what should it forget?',
    'Would you give an AI agent read access to your database? What would you lock down first?',
    'A good bot knows when to stay quiet. Which bot or integration talks too much?',
    'Where in your stack should an agent have to ask before it acts?',
    'Which starter template or example repo taught you the most, and what did you change first?',
    'What’s a workflow you copied from someone else’s repo and still use?',
  ],
  // San Antonio's open data (devsa.community/localhost)
  [
    'Which public dataset would you trust an AI agent to answer from, and which would you double-check yourself?',
  ],
];

export const BUILDER_QUESTIONS: readonly string[] = roundRobin(BUILDER_THEMES);

/** Takes one item from each list in turn, skipping lists that have run out. */
function roundRobin<T>(lists: readonly (readonly T[])[]): T[] {
  const out: T[] = [];
  for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) {
    for (const l of lists) if (i < l.length) out.push(l[i]);
  }
  return out;
}

/** Alternates two lists, starting with `a`, until both run out. */
function weave<T>(a: readonly T[], b: readonly T[]): T[] {
  const out: T[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) out.push(a[i]);
    if (i < b.length) out.push(b[i]);
  }
  return out;
}

/**
 * The general questions, in posting order after the two that went out in October and
 * November 2026. Trimmed in November 2026 of trivia that taught nothing (snacks, browser
 * extensions, terminal prompts, project names), of prompts that invite arguments rather than
 * answers, and of near-duplicates.
 */
const GENERAL_QUESTIONS: readonly string[] = [
  ...TOPICS.slice(2).map((t) => t.question),
  'What’s the worst bug you ever shipped, and how long did it take to find?',
  'What was the first programming language you learned, and would you recommend it to someone starting today?',
  'What’s one tool you’d defend to the death?',
  'What’s a project you started and never finished? No judgment.',
  'What’s the best piece of advice a more experienced developer ever gave you?',
  'What’s something you learned this month that you wish you’d known a year ago?',
  'Which error message has haunted you the most?',
  'What got you into tech in the first place?',
  'What’s the best talk or workshop you’ve been to, and what stuck with you?',
  'Describe what you’re working on right now in five words.',
  'If you had a free weekend, what’s one thing in your life you’d automate?',
  'What’s the oldest code of yours that’s still running somewhere?',
  'Which keyboard shortcut changed your life?',
  'What’s a concept that took you forever to understand, and what finally made it click?',
  'What’s on your desk right now? Setup photos welcome.',
  'What’s the best documentation you’ve ever read?',
  'What did you get wrong in your first technical interview?',
  'What’s a small win from this week? Tests passing count.',
  'What’s a skill outside of coding that made you a better developer?',
  'If you could mentor your day-one self, what’s the first thing you’d say?',
  'What’s your debugging ritual when nothing makes sense?',
  'What’s the strangest place you’ve written or run code?',
  'What’s one repo, newsletter or channel you’d tell every new builder to follow?',
  'What’s something you broke in production, and what did it teach you?',
  'What’s a tech trend you think people are sleeping on?',
  'What’s the last thing you looked up that you’ve already looked up a hundred times?',
  'If your codebase were a San Antonio landmark, which one would it be?',
  'What’s a hobby project that taught you more than a class or course did?',
  'What’s the best question someone asked you at an event?',
  'Which game got you curious about how software works?',
  'What are you trying to learn next? Someone here might be able to help.',
  // San Antonio, the groups and the partners
  'Where in San Antonio do you get your best work done, outside of home?',
  'Best breakfast taco spot to fuel up before an event? Defend your pick.',
  'Which event on the DEVSA calendar have you been meaning to try?',
  'If you could start a new tech group in San Antonio, what would it be about?',
  'Student org folks: what does your group do that every group should copy?',
  'What would make it easier to show up to your first event?',
  'What’s a San Antonio problem you’d love to see someone build a fix for?',
  'Who in the San Antonio tech community helped you along the way? Give them a shoutout.',
  'What’s one thing San Antonio’s tech scene does better than anywhere else?',
  'Which campus, company or space would you love to see an event in?',
  'Group organizers: what’s coming up that people here should know about?',
  'What talk would you give at a San Antonio tech event if someone asked you tomorrow?',
  // San Antonio's open data (devsa.community/localhost)
  'There are over 1,500 public map layers about San Antonio. What would you search for first?',
  'If you could put any two San Antonio datasets on one map, which two, and what would you look for?',
  'What’s a question about San Antonio you think the city’s open data could answer?',
  'Have you ever built something with public data? Share it, even if it was a spreadsheet.',
];

/**
 * Posting order. The first two already posted (Oct 19 and Nov 4, 2026) and stay first; after
 * them the general questions alternate with BUILDER_QUESTIONS, so neither crowd waits months.
 */
export const QUESTIONS: readonly string[] = [
  TOPICS[0].question,
  TOPICS[1].question,
  ...weave(GENERAL_QUESTIONS, BUILDER_QUESTIONS),
];

/**
 * Polls for people building with agents, open source and open data, from the same themes as
 * BUILDER_QUESTIONS. Woven into POLLS below.
 */
export const BUILDER_POLLS: readonly DiscordPoll[] = [
  // Leads on its own on Nov 5, 2026, so from the next week each Thursday poll matches
  // Wednesday's question: secrets with secrets, agents with agents.
  {
    question: 'Ever leaked a secret?',
    answers: ['Never', 'Caught it before I pushed', 'Pushed it, rotated it fast', 'Found out the hard way'],
  },
  {
    question: 'How do your side projects handle secrets?',
    answers: ['A .env file', 'My host’s environment variables', 'A secrets manager or vault', 'Short-lived tokens (OIDC), no keys', 'Hardcoded. No judgment.'],
  },
  {
    question: 'How do you use AI agents today?',
    answers: ['Not yet', 'Chat only', 'In my editor', 'Running on their own', 'I build agents'],
  },
  {
    question: 'Where’s your bottleneck now?',
    answers: ['Writing code', 'Reviewing code', 'Testing', 'Knowing what to build', 'Deploying'],
  },
  {
    question: 'An AI agent opened a pull request on your repo. You…',
    answers: ['Review it like any other', 'Review it twice as hard', 'Merge if the tests pass', 'Close it'],
  },
  {
    question: 'Whose San Antonio open data would you explore first?',
    answers: ['City of San Antonio', 'Bexar County', 'VIA', 'San Antonio River Authority', 'Alamo Area MPO', 'Opportunity Home', 'Edwards Aquifer Authority'],
  },
  {
    question: 'Would you let an AI agent post for you without approval?',
    answers: ['Never', 'Only in private channels', 'Once it earns my trust', 'It already does'],
  },
  {
    question: 'How do you start a new project?',
    answers: ['From scratch', 'A starter template', 'Copying my last project', 'An AI scaffold'],
  },
  {
    question: 'One AI model or a council of them?',
    answers: ['One model I trust', 'Ask a few and compare', 'Depends on the stakes', 'I ask a person'],
  },
  {
    question: 'OIDC or rotating keys?',
    answers: ['OIDC, nothing stored', 'Rotate on a schedule', 'Rotate when something leaks', 'What’s OIDC?'],
  },
  {
    question: 'Which agent would you build first?',
    answers: ['Code reviewer', 'Incident responder', 'Repo maintainer', 'Content drafter', 'Data analyst', 'Personal assistant'],
  },
];

/**
 * The general polls after the two that already posted. Trimmed in November 2026 of polls with
 * nothing to talk about after voting (dark mode, browser tabs, where you work) and of three
 * food polls down to the one about events.
 */
const GENERAL_POLLS: readonly DiscordPoll[] = [
  {
    question: 'Where’s your code right now?',
    answers: ['Committed and pushed', 'Committed, not pushed', 'Uncommitted changes', 'Don’t ask'],
  },
  {
    question: 'What do you reach for first when you’re stuck?',
    answers: ['The docs', 'A search engine', 'An AI assistant', 'A rubber duck', 'A friend or coworker'],
  },
  {
    question: 'Best way to spend a Saturday?',
    answers: ['Side project', 'Hackathon', 'An event or workshop', 'Touching grass'],
  },
  { question: 'What do you name your main branch?', answers: ['main', 'master', 'trunk', 'I’ve never checked'] },
  {
    question: 'Which would you rather fix?',
    answers: ['A CSS layout bug', 'A race condition', 'A flaky test', 'A timezone bug'],
  },
  {
    question: 'How do you feel about AI coding assistants?',
    answers: ['I use them every day', 'I use them sometimes', 'Tried them, not for me', 'Haven’t tried yet'],
  },
  { question: 'Monorepo or many repos?', answers: ['Monorepo', 'Many repos', 'Depends on the team'] },
  {
    question: 'Your first computer was a…',
    answers: ['Desktop PC', 'Laptop', 'Mac', 'School or library computer', 'Phone or tablet'],
  },
  {
    question: 'What’s the best way to land a job in tech?',
    answers: ['Referrals', 'Applying online', 'Going to events', 'Building in public', 'Internships'],
  },
  {
    question: 'Which event format do you like most?',
    answers: ['Talks', 'Workshops', 'Hackathons', 'Socials', 'Conferences'],
  },
  {
    question: 'How many side projects are you “working on” right now?',
    answers: ['Zero', 'One', 'Two or three', 'Four or more'],
  },
  {
    question: 'What’s the hardest part of learning to code?',
    answers: ['Getting started', 'Staying consistent', 'Debugging', 'Knowing what to build next'],
  },
  { question: 'Which would you rather debug?', answers: ['Someone else’s code', 'My own code from a year ago'] },
  {
    question: 'How do you write commit messages?',
    answers: ['Detailed', 'Short and clear', '“fix”', '“wip”, forever'],
  },
  {
    question: 'How do you keep up with tech news?',
    answers: ['Newsletters', 'Podcasts', 'YouTube', 'Social media', 'This Discord'],
  },
  {
    question: 'Where in San Antonio should there be more tech events?',
    answers: ['Downtown', 'North side', 'South side', 'East side', 'West side', 'Online'],
  },
  {
    question: 'How do you usually get to events?',
    answers: ['Drive', 'Bus or VIA', 'Bike or scooter', 'Rideshare', 'I join online'],
  },
  {
    question: 'What brings you to an event?',
    answers: ['The talk', 'The people', 'Job leads', 'The food, honestly'],
  },
];

/** Posting order: the one that posted (Nov 3, 2026), then builder and general polls, alternating. */
export const POLLS: readonly DiscordPoll[] = [
  // The video's question, answered with the server's own onboarding roles.
  // Discord allows exactly ten answers.
  {
    question: 'What are you into?',
    answers: [
      'Python',
      'AI & Agents',
      'Security & Hacking',
      'Cloud & DevOps',
      'Data',
      'Web & .NET',
      'Game Dev & Unity',
      'Design & UX',
      'Linux & Open Source',
      'Startups',
    ],
  },
  // From Nov 5, 2026: builder polls on Thursdays, to match Wednesday's builder question, and
  // general polls on Tuesdays. Buy or build takes Tuesday Nov 10; "Tabs or spaces?", queued for
  // Nov 5, follows on Nov 17. Buy or build describes both and endorses neither: no product named.
  ...weave(BUILDER_POLLS, [
    {
      question: 'For coding agents, would you rather buy or build?',
      answers: ['Buy a product', 'Build on an open framework', 'Both', 'Neither yet'],
    },
    { question: 'Tabs or spaces?', answers: ['Tabs', 'Spaces', 'Whatever the formatter says'] },
    ...GENERAL_POLLS,
  ]),
];

/** Build-and-tell prompts for the same themes. Woven into BUILD_PROMPTS below. */
export const BUILDER_BUILD: readonly string[] = [
  'Forked a template or starter this week? Show what you changed to make it yours, and why.',
  'Built or tried an AI agent this week? Show it, and tell us where a person still signs off.',
  'Built something with San Antonio’s open data? Show us, even if it’s one chart.',
  'Replaced a stored key with something safer this week? Show the before and after, minus the key.',
];

const GENERAL_BUILD: readonly string[] = [
  'What did you ship this week? A feature, a fix, a first commit. Small counts.',
  'Show us something you built this week. Half-finished counts.',
  'Post a screenshot of what you’re building. No context required.',
  'Learned something new this week? Show us what you made while learning it.',
  'What are you building this weekend? Tell us now, show us Monday.',
  'Share a bug you squashed this week, and how you finally found it.',
  'Class project, side project or work demo: what moved forward this week?',
  'Show the before and after of something you improved this week.',
  'What did you build with a tool you’d never used before?',
  'Opened a pull request this week? Link it and tell us what it does.',
  'Show us your work in progress. Unfinished is the point.',
];

/** Posting order: the first general prompt goes out Nov 6, 2026, then the two lists alternate. */
export const BUILD_PROMPTS: readonly string[] = weave(GENERAL_BUILD, BUILDER_BUILD);

/**
 * Seasons take over the rotation while they run, then hand it back.
 *
 * `from` and `to` are inclusive `MM-DD`. Thanksgiving moves every year, so it
 * is computed instead: Monday to Friday of the week of the fourth Thursday in
 * November. Fiesta moves too, but around San Jacinto Day (April 21) every year,
 * and its copy says "Fiesta" rather than naming a day, so a fixed window holds.
 *
 * Inside a season the same Mon/Wed, Tue/Thu, Fri split applies, and each list
 * posts from its top: the first question goes out on the season's first question
 * day, whatever weekday the season opens on. (It counted weeks from the Monday
 * before the season until December 2026, so one that opened on a Friday never
 * posted its best prompts.) Each list is long enough that nothing repeats
 * within one season.
 */
export interface Season {
  name: string;
  /** Shown in the post's label: `-# 🎃 QUESTION OF THE DAY · SPOOKY SEASON`. */
  emoji: string;
  label: string;
  from: string;
  to: string;
  questions: readonly string[];
  polls: readonly DiscordPoll[];
  build: readonly string[];
}

export const SEASONS: readonly Season[] = [
  {
    name: 'New Year',
    emoji: '🎆',
    label: 'NEW YEAR',
    from: '01-01',
    to: '01-10',
    questions: [
      'What’s one thing you want to learn or build this year?',
      'What would you tell someone who wants to start coding this month?',
      'What’s your tech resolution this year, and how should we hold you to it?',
      'What’s one habit from last year you’re leaving behind?',
      'Which San Antonio tech event are you hoping to make it to this year?',
    ],
    polls: [
      {
        question: 'What would help you stick with it this year?',
        answers: ['Someone to build with', 'A deadline', 'A place to show it', 'More free time'],
      },
      {
        question: 'Which would you most like to try this year?',
        answers: ['Giving a talk', 'A hackathon', 'Mentoring someone', 'Volunteering at an event'],
      },
      {
        question: 'Your tech resolution this year?',
        answers: ['Learn a new language', 'Ship a side project', 'Speak at an event', 'Contribute to open source', 'Go to more events'],
      },
      { question: 'How long do your resolutions usually last?', answers: ['All year', 'A few months', 'Until February', 'Resolutions?'] },
      { question: 'Back at it this week?', answers: ['Fully back', 'Easing in', 'Still on break', 'Never left'] },
    ],
    build: [
      'First build-and-tell of the year: show us what you made over the break.',
      'New year, new build: what are you starting? A name and one sentence is enough.',
    ],
  },
  {
    name: 'Fiesta',
    emoji: '🎉',
    label: '¡VIVA FIESTA!',
    from: '04-12',
    to: '04-26',
    questions: [
      'If your current project earned a Fiesta medal, what would it look like?',
      'Which Fiesta food would make the best name for a programming language?',
      'What San Antonio tradition would make a great hackathon theme?',
      'If you could build one app for Fiesta-goers, what would it do?',
      'Fiesta or fixing that bug: what wins this weekend?',
    ],
    polls: [
      { question: 'Best Fiesta food?', answers: ['Chicken on a stick', 'Corn in a cup', 'Gorditas', 'Funnel cake', 'Turkey legs'] },
      { question: 'How many Fiesta medals do you own?', answers: ['None yet', 'A few', 'A whole sash', 'I make my own'] },
      { question: 'Cascarones: yes or no?', answers: ['Yes, crack them all', 'Only on friends', 'Absolutely not'] },
      {
        question: 'Favorite Fiesta parade?',
        answers: ['Battle of Flowers', 'Fiesta Flambeau', 'Texas Cavaliers River Parade', 'I skip the crowds'],
      },
    ],
    build: [
      'Show us what you built between parades.',
      'Show us a project you’d pin a Fiesta medal on.',
      'Fiesta’s wrapping up: what did you ship while the city partied?',
    ],
  },
  {
    name: 'Halloween and Día de los Muertos',
    emoji: '🎃',
    label: 'SPOOKY SEASON',
    from: '10-20',
    to: '11-02',
    questions: [
      'What’s the scariest thing you’ve ever found in a codebase?',
      'What bug still haunts you? Tell it like a ghost story.',
      'If your tech stack dressed up for Halloween, what would it go as?',
      // Fourth, so it lands on November 1 or 2.
      'For Día de los Muertos: which retired technology deserves a spot on the ofrenda?',
      'What’s the most cursed code you’ve ever written on purpose?',
      'What’s your best horror story from a deploy that went wrong?',
    ],
    polls: [
      {
        question: 'Scariest thing to find on a Friday afternoon?',
        answers: ['A failing deploy', 'A 500-file merge conflict', 'No tests', 'A “quick question” at 4:59'],
      },
      { question: 'Best Halloween costume for a developer?', answers: ['A rubber duck', 'A 404 page', 'The cloud', 'A segfault'] },
      { question: 'Which haunts you more?', answers: ['Legacy code', 'Undocumented APIs', 'Flaky tests', 'Timezones'] },
      {
        question: 'Best fuel for a late-night debugging session?',
        answers: ['Halloween candy', 'Pan de muerto', 'Coffee, black as the void', 'Leftover pizza'],
      },
    ],
    build: [
      'Show us what you built this week, especially if it’s held together with duct tape.',
      'Show us a project you brought back from the dead this week.',
      'Halloween’s over: show us the build that survived it.',
    ],
  },
  {
    name: 'Thanksgiving',
    emoji: '🦃',
    label: 'THANKSGIVING WEEK',
    from: 'thanksgiving',
    to: 'thanksgiving',
    questions: [
      'Which open source project are you most thankful for?',
      'Who in the San Antonio tech community are you thankful for this year, and why? Tag them if they’re here.',
    ],
    polls: [
      {
        question: 'What are you most thankful for this year?',
        answers: ['A good mentor', 'A great team', 'Free tiers', 'Answers on a forum from 2012'],
      },
      {
        question: 'Thanksgiving week plans?',
        answers: ['Unplugging completely', 'Side project time', 'Working through it', 'Explaining my job to relatives'],
      },
    ],
    build: ['Black Friday edition: skip the lines and show us what you built this week. Leftovers welcome.'],
  },
  {
    name: 'Holidays',
    emoji: '🎄',
    label: 'HOLIDAY EDITION',
    // After the Christmas countdown (ADVENT), so the year's last week still has its reflections.
    from: '12-26',
    to: '12-31',
    questions: [
      'Which San Antonio tech event was your favorite this year?',
      'What’s the best thing you built or learned this year?',
      'What’s on your tech wish list this year?',
      'What gift would you give your younger developer self?',
      'Tamales, the lights on the River Walk, or code freeze: what are you looking forward to most this month?',
      'Who helped you grow the most this year? Give them a shoutout.',
    ],
    polls: [
      { question: 'Tamales: which kind?', answers: ['Pork', 'Chicken', 'Bean and cheese', 'Sweet', 'All of them'] },
      { question: 'How was your year in tech?', answers: ['Best one yet', 'Steady', 'Rough, but I learned a lot', 'Ask me in January'] },
      { question: 'Code freeze over the holidays?', answers: ['Strict freeze', 'Small fixes only', 'Shipping on Christmas Eve', 'What freeze?'] },
      {
        question: 'Best holiday break project?',
        answers: ['Learning something new', 'Finishing a side project', 'Cleaning up old repos', 'No code, just rest'],
      },
      {
        question: 'How many unread notifications are you taking into the new year?',
        answers: ['Under 10', '10 to 100', '100 to 1,000', 'I declared bankruptcy'],
      },
      {
        question: 'What did you learn the most about this year?',
        answers: ['A new language', 'A new framework', 'AI tools', 'Working with people', 'Asking for help'],
      },
    ],
    build: [
      'Show us something you shipped this year that you’re proud of.',
      'Show us your holiday break project, even if it’s just a plan.',
      'Last Friday of the year: post your favorite build from this year.',
    ],
  },
];

/**
 * The Christmas countdown (December 2026): one post a day, December 1 to 23, weekends included, replacing the
 * general rotation for the month's first three and a half weeks (Jesse found the regular questions flat). Each day is
 * written for its date: building and learning across full-stack AI, databases, web and game design, security, the
 * harness around a model and the developer loop, a LeetCode-style problem every week, agents, model choice, open
 * weights and local models. No news hooks: the posts are written weeks ahead, and a headline would be stale by the
 * time it posted (Jesse), so each is a question that holds whatever ships that week. San Antonio runs through it, and
 * so does DEVSA's own: localhost:210, DEVSA TV, DEVSA FM, and a day for each conference's crowd (PySanAntonio's
 * Python Jeopardy, The Model's creators, More Human Than Human's AI engineers, Access Granted's hacker club).
 * Fridays keep build-and-tell in #build-and-tell; the rest, DEVSA FM's song included, post in #vibe-chat.
 *
 * No LeetCode (Jesse, December 2026). Its slots went to Jeopardy, with the reply behind a Discord spoiler (||…||)
 * so people answer, then click to reveal: PySanAntonio's day takes a clue from the Python Jeopardy board played at
 * PySanAntonio II (next-sasw, lib/python-jeopardy.ts), and two AI Jeopardy days define a harness and a software
 * factory. A creative thread runs through the month, The Model's challenge: picture an AI agent with an image
 * model (Dec 3), animate it with a video model (Dec 9), give it a soundtrack for DEVSA FM (Dec 14), then put it in a
 * game (Dec 19), sharing the prompt and the model each time.
 *
 * Not "Advent of Code" (Eric Wastl's name). Groups and partners are never named; tools are, as examples.
 * The label reads `-# 🔔 22 days to Christmas · Visual inspiration`: one count, normal case, the topic in plain words.
 * It read `DAY 3 · 22 DAYS TO CHRISTMAS · VISUAL INSPIRATION` for a day, two counts in capitals (Jesse found it confusing).
 */
export interface AdventDay {
  /** `MM-DD`. */
  date: string;
  /**
   * Leads the label, varied by the kind of day (Jesse, December 2026): 🎁 build-and-tell, ❄️ LeetCode, ✨ DEVSA's
   * own days (its conferences, localhost:210, DEVSA TV and FM), and ⛄ 🔔 🕯️ 🧦 ⭐
   * rotating through the rest, never the same two days running. 🌟 closes it on the 23rd.
   */
  emoji: string;
  /** Shown after the countdown in the label, in plain words. */
  topic: string;
  /** A poll may carry a `note` above it: an example in a code block and the answer behind a spoiler. */
  prompt: { kind: 'question'; text: string } | { kind: 'poll'; poll: DiscordPoll; note?: string } | { kind: 'build'; text: string };
}

export const ADVENT: readonly AdventDay[] = [
  { date: '12-01', emoji: '⛄', topic: 'Countdown starts', prompt: { kind: 'question', text: "What’s one thing you want to build or learn before the year ends? Post it here, and we’ll check in before Christmas." } },
  { date: '12-02', emoji: '🔔', topic: 'Visual inspiration', prompt: { kind: 'question', text: 'Share your visual inspiration: a site or interface you think is just cool, and tell us what caught your eye.' } },
  { date: '12-03', emoji: '✨', topic: 'Your agent: the image', prompt: { kind: 'question', text: "What does an AI agent look like to you? Create one with any AI image model, then share the image, your prompt and the model you used. Your agent comes back later this month. <https://devsa.community/events/the-model>" } },
  { date: '12-04', emoji: '🎁', topic: 'Build-and-tell', prompt: { kind: 'build', text: 'Countdown build-and-tell: show us what you’re building this December, finished or not.' } },
  { date: '12-05', emoji: '✨', topic: 'PySanAntonio', prompt: { kind: 'question', text: "Python Jeopardy, from PySanAntonio: Easy as Pi, for $200.\n> The “Pi” in this credit-card-sized computer originally came from Python.\nAnswer in the form of a question, then reveal ours: ||**What is Raspberry Pi?** It was made to teach kids to code, and Python was the language it shipped with. It still comes with Python, and an editor for beginners, out of the box.||" } },
  { date: '12-06', emoji: '🕯️', topic: 'Databases', prompt: { kind: 'poll', poll: { question: 'What’s the database behind your current project?', answers: ['Postgres', 'MySQL', 'SQLite', 'A document store (Mongo, Firestore)', 'A vector database', 'A spreadsheet, honestly'] } } },
  { date: '12-07', emoji: '✨', topic: 'Access Granted', prompt: { kind: 'question', text: 'Hacker club hours: what’s the cleverest bug you’ve found or the best CTF challenge you’ve solved? Walk us through how you got in. Sandboxes and your own systems only.' } },
  { date: '12-08', emoji: '❄️', topic: 'AI Jeopardy', prompt: { kind: 'question', text: "AI Jeopardy, for $200.\n> It’s everything around a model that turns it into an agent: the prompts, the tools it can call, the checks on its work and the loop that runs it.\nAnswer in the form of a question, then reveal ours: ||**What is a harness?** The model does the thinking; the harness decides what it sees, what it can do and when its work is good enough. Two teams on the same model can get very different results because of their harness.||" } },
  { date: '12-09', emoji: '✨', topic: 'Your agent: the video', prompt: { kind: 'question', text: "Bring your AI agent to life: animate the one you drew with any AI video model. Share the clip, your prompt and the video model you used. Didn’t make one on December 3? Start now." } },
  { date: '12-10', emoji: '🧦', topic: 'The harness', prompt: { kind: 'question', text: 'The harness around a model, its prompts, tools, tests and guardrails, matters as much as the model. What’s one piece of your harness you’d never ship without?' } },
  { date: '12-11', emoji: '🎁', topic: 'Build-and-tell', prompt: { kind: 'build', text: 'Show us something you built with an AI model this year, and what you’d do differently now.' } },
  { date: '12-12', emoji: '✨', topic: 'localhost:210', prompt: { kind: 'question', text: 'San Antonio’s open data is spread across eight publishers: the City, Bexar County, VIA, the San Antonio River Authority, the Alamo Area MPO, Opportunity Home, the Edwards Aquifer Authority and TxDOT. Which would you open first, and what would you go looking for? <https://devsa.community/localhost>' } },
  { date: '12-13', emoji: '🔔', topic: 'Developer loops', prompt: { kind: 'question', text: "When you change your code, how long until you see whether it worked: a second, a minute, a full deploy? What’s the one thing that slows you down most?" } },
  { date: '12-14', emoji: '✨', topic: 'Your agent: the soundtrack', prompt: { kind: 'question', text: "Give your AI agent a soundtrack: its theme song, made with any AI audio model or platform, from ElevenLabs to Suno. Share the track, your prompt and what you used. Tracks may play on future DEVSA FM streams. <https://devsa.community/fm>" } },
  { date: '12-15', emoji: '❄️', topic: 'AI Jeopardy', prompt: { kind: 'question', text: "AI Jeopardy, for $400.\n> Instead of writing every line, a team builds this: a repeatable setup where agents write, test and ship the code, and people design the system and review what comes out.\nAnswer in the form of a question, then reveal ours: ||**What is a software factory?** The work moves from typing code to building the line that makes it: the specs, the agents, the tests and the checks at every step.||" } },
  { date: '12-16', emoji: '✨', topic: 'The Model', prompt: { kind: 'question', text: 'For the creatives: what’s something you made with AI that you couldn’t have made alone, and which part did you insist on doing yourself?' } },
  // Was "your stack, front to back, including where the model runs and where its data lives": it assumed everyone
  // builds full-stack AI apps. The 12-10 harness question got no replies for the same reason (Jesse, 2026-12-10), so
  // this asks for the idea first and the stack as a bonus.
  { date: '12-17', emoji: '⭐', topic: 'Your AI app', prompt: { kind: 'question', text: 'If you built one small AI app over the break, what would it do? One sentence is plenty. Bonus: what would you build it with?' } },
  { date: '12-18', emoji: '🎁', topic: 'Build-and-tell', prompt: { kind: 'build', text: 'Last build-and-tell before Christmas: show us the project you’re wrapping up for the year.' } },
  { date: '12-19', emoji: '⛄', topic: 'Your agent: the game', prompt: { kind: 'question', text: "Put your AI agent in a game: what would it do, and what would the player do? Tell us in one sentence and what you’d build it with. Built a prototype? Share it." } },
  { date: '12-20', emoji: '✨', topic: 'DEVSA TV', prompt: { kind: 'question', text: 'DEVSA TV puts San Antonio’s builders on TVSA, the city’s public access channel. If you could spotlight one local builder, group or project on air, who or what would it be? <https://devsa.community/tv>' } },
  { date: '12-21', emoji: '⛄', topic: 'Check-in', prompt: { kind: 'question', text: "On December 1 you told us what you wanted to build or learn before the year ends. How’s it going? Half-finished counts." } },
  // Was "if agents wrote, tested and shipped most of your code, where would you put the one human checkpoint": the
  // same abstract, agents-in-production framing as 12-10's harness question, which got no replies. A poll anyone who
  // has used an AI for code can answer, with the checkpoint question kept in the note for those who build agents.
  {
    date: '12-22',
    emoji: '✨',
    topic: 'More Human Than Human',
    prompt: {
      kind: 'poll',
      note: 'Pick the one you always do. Building agents? Tell us where you’d put the one human checkpoint.',
      poll: {
        question: 'When an AI writes code for you, what do you check before you trust it?',
        answers: ['I run the tests', 'I read every line', 'I try it myself', 'I ask another model to review it', 'I ship it and hope 😅', 'I don’t use AI for code yet'],
      },
    },
  },
  { date: '12-23', emoji: '🌟', topic: 'Last question', prompt: { kind: 'question', text: "Last question before Christmas: who in San Antonio helped you learn or build something this year? Give them a shoutout, and tag them if they’re here." } },
];

/**
 * January 11 to 29, 2027, written for their dates: the regular rotation repeated a subject within days and leaned on
 * people who already run agents and cloud accounts. These can be answered by someone still learning, and the last two
 * weeks are about meeting people, for DreamWeek's Connections theme (never named). Five came out of the general banks,
 * which pause for these three weeks and resume on February 1.
 */
export const JANUARY_2027: Readonly<Record<string, DatedPrompt>> = {
  '2027-01-11': { kind: 'question', text: 'How do you know AI is actually helping you? What would you look at?' },
  '2027-01-12': {
    kind: 'poll',
    poll: { question: 'What’s your editor?', answers: ['VS Code', 'Cursor', 'A JetBrains IDE', 'Vim or Neovim', 'Emacs', 'Something else'] },
  },
  '2027-01-13': { kind: 'question', text: 'What’s a small tool or script you made just for yourself?' },
  '2027-01-14': {
    kind: 'poll',
    poll: {
      question: 'Where do you get stuck most?',
      answers: ['Getting started', 'Knowing what to build', 'Debugging', 'Finishing', 'Showing it to people'],
    },
  },
  '2027-01-15': { kind: 'build', text: 'Show us something you made this week. If AI helped, what did you have to fix yourself?' },
  '2027-01-18': { kind: 'question', text: 'What would you build to help someone in your neighborhood?' },
  '2027-01-19': {
    kind: 'poll',
    poll: {
      question: 'What do you want most from an event?',
      answers: ['Learn something', 'Build something', 'Meet people', 'Show my project'],
    },
  },
  '2027-01-20': { kind: 'question', text: 'Who did you meet at an event that changed what you’re working on?' },
  '2027-01-21': {
    kind: 'poll',
    poll: {
      question: 'How do you learn a new language or framework?',
      answers: ['Official docs', 'Video courses', 'Building something right away', 'Asking an AI', 'Asking a person'],
    },
  },
  '2027-01-22': { kind: 'build', text: 'What’s working now that wasn’t working on Monday?' },
  '2027-01-25': {
    kind: 'question',
    text: 'If you could ask San Antonio’s open data one question in plain English, what would it be?',
  },
  '2027-01-26': {
    kind: 'poll',
    poll: { question: 'When do you do your best work?', answers: ['Early morning', 'Afternoon', 'Late night', 'Whenever the deadline is'] },
  },
  '2027-01-27': { kind: 'question', text: 'What’s something another person taught you this month?' },
  '2027-01-28': {
    kind: 'poll',
    poll: { question: 'How many events did you make it to this month?', answers: ['None yet', 'One', 'Two or three', 'I lost count'] },
  },
  '2027-01-29': {
    kind: 'build',
    text: 'Show us something you tried because of a talk, an event or a person you met this month.',
  },
};

/** A prompt written for one date. Posts with the everyday label. */
export type DatedPrompt = { kind: 'question' | 'build'; text: string } | { kind: 'poll'; poll: DiscordPoll };

/** The countdown day for a San Antonio date, if it's December 1 to 23. */
export function adventFor(dayKey: string): AdventDay | null {
  return ADVENT.find((d) => d.date === dayKey.slice(5)) ?? null;
}

/**
 * Christmas Eve and Christmas Day post nothing: the countdown ends on the 23rd, and Jesse posts a Merry Christmas GIF
 * by hand on the 24th (December 2026). The holiday edition picks up on the 26th.
 */
const QUIET_DAYS = ['12-24', '12-25'];
export const isQuietDay = (dayKey: string) => QUIET_DAYS.includes(dayKey.slice(5));

/**
 * The Monday the general banks start from: the first day these posted, so each
 * list runs from its top. Moving it restarts every list.
 */
const EPOCH = Date.UTC(2026, 9, 19);
const DAY = 86_400_000;

const dayNumber = (dayKey: string) => Math.round((Date.parse(`${dayKey}T00:00:00Z`) - EPOCH) / DAY);
const dayKeyOf = (day: number) => new Date(EPOCH + day * DAY).toISOString().slice(0, 10);
const weekdayOf = (day: number) => ((day % 7) + 7) % 7; // 0 = Monday
const KIND_BY_WEEKDAY: readonly (PromptKind | null)[] = ['question', 'poll', 'question', 'poll', 'build', null, null];

/** Monday and Friday of Thanksgiving week, as day numbers. */
function thanksgivingWeek(year: number): [number, number] {
  const nov1 = new Date(Date.UTC(year, 10, 1)).getUTCDay(); // 0 = Sunday
  const thursday = 1 + ((4 - nov1 + 7) % 7) + 21;
  const key = `${year}-11-${String(thursday).padStart(2, '0')}`;
  return [dayNumber(key) - 3, dayNumber(key) + 1];
}

/** The season running on a date, and the day number it started on. */
export function seasonFor(dayKey: string): { season: Season; start: number } | null {
  const year = +dayKey.slice(0, 4);
  const day = dayNumber(dayKey);
  for (const season of SEASONS) {
    const [start, end] =
      season.from === 'thanksgiving'
        ? thanksgivingWeek(year)
        : [dayNumber(`${year}-${season.from}`), dayNumber(`${year}-${season.to}`)];
    if (day >= start && day <= end) return { season, start };
  }
  return null;
}

/**
 * How many general-bank posts of this kind went out before `day`. Season days
 * and dated prompts are not counted, so they pause the bank and it resumes where
 * it left off. A loop over the days since EPOCH: a few hundred a year, nothing to keep.
 */
function generalIndex(day: number, kind: PromptKind): number {
  let n = 0;
  for (let d = 0; d < day; d++) {
    const key = dayKeyOf(d);
    if (KIND_BY_WEEKDAY[weekdayOf(d)] === kind && !seasonFor(key) && !adventFor(key) && !isQuietDay(key) && !JANUARY_2027[key]) n++;
  }
  return n;
}

/** How many posts of this kind a season has had before `day`. */
function seasonIndex(start: number, day: number, kind: PromptKind): number {
  let n = 0;
  for (let d = start; d < day; d++) if (KIND_BY_WEEKDAY[weekdayOf(d)] === kind) n++;
  return n;
}

/**
 * What to post on a San Antonio date (`YYYY-MM-DD`), or null on a weekend outside the Christmas countdown.
 *
 * Outside a season, each bank posts in list order from EPOCH. In a season its
 * own lists do the same from the day it starts.
 */
export type DayPrompt =
  | { kind: 'question'; text: string; season?: Season; topic?: (typeof TOPICS)[number]; advent?: AdventDay }
  | { kind: 'poll'; poll: DiscordPoll; season?: Season; advent?: AdventDay }
  | { kind: 'build'; text: string; season?: Season; advent?: AdventDay };

export function promptForDay(dayKey: string): DayPrompt | null {
  // The Christmas countdown posts every day, weekends included, ahead of any season or bank.
  const advent = adventFor(dayKey);
  if (advent) return { ...advent.prompt, advent } as DayPrompt;
  if (isQuietDay(dayKey)) return null;
  const dated = JANUARY_2027[dayKey];
  if (dated) return dated as DayPrompt;

  const day = dayNumber(dayKey);
  const weekday = weekdayOf(day);
  const kind = KIND_BY_WEEKDAY[weekday];
  if (!kind) return null;
  const at = <T,>(list: readonly T[], i: number) => list[((i % list.length) + list.length) % list.length];

  const found = seasonFor(dayKey);
  if (found) {
    const { season, start } = found;
    const i = seasonIndex(start, day, kind);
    if (kind === 'question') return { kind, text: at(season.questions, i), season };
    if (kind === 'poll') return { kind, poll: at(season.polls, i), season };
    return { kind, text: at(season.build, i), season };
  }

  const n = generalIndex(day, kind);
  if (kind === 'question') {
    const text = at(QUESTIONS, n);
    return { kind, text, topic: TOPICS.find((t) => t.question === text) };
  }
  if (kind === 'poll') return { kind, poll: at(POLLS, n) };
  return { kind, text: at(BUILD_PROMPTS, n) };
}
