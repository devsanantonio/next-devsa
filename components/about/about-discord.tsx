import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Animated } from "@/components/follow/stickers"

/**
 * The Discord, on /about: the page a search for "San Antonio tech Discord" can land on. /discord is only a
 * redirect to the invite, so until this there was no page that said what the server is or what happens in it.
 *
 * It follows the origin story, which tells how DEVSA started as a Discord server in September 2023; this says
 * what the server is now. Left, the claim and the way in; right, a dark card drawn like the server's channel
 * list, one channel per weekly rhythm (the bots that post there, per CLAUDE.md: the Monday calendar, the
 * weekday prompts, Build-and-tell Friday). The card is the same dark card the repo cards on /fm and /localhost
 * use. (The first version set "San Antonio's tech Discord. Where DEVSA started." as a four-line headline beside
 * a plain list, and the headline swamped the section.)
 *
 * No member count: it moves every week, and a stale number is worse than none.
 *
 * Under it, the rest of the channels DEVSA runs (November 2026), so this section answers "where do I follow
 * DEVSA" in full rather than for the Discord alone. Discord keeps the lead because it is where DEVSA started and
 * where people talk; the others are where DEVSA announces. Facebook is reached through Instagram's shared posts,
 * so it is named there rather than given a tile of its own.
 */
const CHANNELS: { name: string; when: string; what: string }[] = [
  { name: "community-calendar", when: "Mondays", what: "The week's meetups, workshops and conferences, from the calendar" },
  { name: "vibe-chat", when: "Weekdays", what: "A question of the day, or a poll, to get people talking" },
  { name: "build-and-tell", when: "Fridays", what: "Show what you built this week, finished or not" },
]

export function AboutDiscord({ members }: { members?: number }) {
  return (
    <section id="discord" className="w-full scroll-mt-20 bg-white" data-bg-type="light">
      <div className="page-shell border-t border-gray-200 py-16 md:py-24">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
        <div>
          <h2 className="text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-gray-900 md:text-5xl lg:text-6xl xl:text-7xl">
            San Antonio&apos;s tech{" "}
            <span className="font-serif font-normal text-gray-500">Discord.</span>
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-gray-600">
            {/* The why, not a third telling of the start (November 2026): the timeline and the origin story already
                say DEVSA began here. It sums up the channel card beside it: Mondays, weekdays, Fridays. */}
            Between the meetups, this is where San Antonio&apos;s learners and builders find each other: the week&apos;s
            events every Monday, a question to answer on weekdays, and what people built every Friday.
          </p>
          <a
            href="/discord"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-6 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-gray-800"
          >
            Join the Discord <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* The server, drawn as its channel list, with one of /follow's stickers on its corner (Jesse, November
            2026: the section read plain): the logo's prompt, animated
            (its still frame under reduced motion). Decoration, so aria-hidden, and only from lg, where the
            column has room for them to overhang. */}
        <div className="relative min-w-0">
          <span aria-hidden className="pointer-events-none absolute -bottom-10 -right-8 z-10 hidden -rotate-6 drop-shadow-[0_8px_14px_rgba(0,0,0,.35)] lg:block">
            <Animated src="/follow/prompt.webp" still="/follow/prompt-still.webp" alt="" className="w-24" />
          </span>
        <div className="min-w-0 overflow-hidden rounded-2xl border border-neutral-800 bg-[#0a0a0a] text-white">
          <div className="flex items-center justify-between gap-4 border-b border-neutral-800 px-5 py-3">
            <p className="font-mono text-[12px] text-white/80">DEVSA · Discord</p>
            {/* The live count, from the invite (lib/discord-members.ts), as a fact about the server. */}
            {members ? (
              <p className="font-mono text-[12px] text-white/70">
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#00b2a9] align-middle" aria-hidden />
                {members.toLocaleString("en-US")} members
              </p>
            ) : null}
          </div>
          <ul className="divide-y divide-neutral-800">
            {CHANNELS.map((c) => (
              <li key={c.name} className="px-5 py-5">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-mono text-[15px] text-white">
                    <span className="mr-1.5 text-[#00b2a9]">#</span>
                    {c.name}
                  </p>
                  <p className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-white/50">{c.when}</p>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">{c.what}</p>
              </li>
            ))}
          </ul>
          <a
            href="/discord"
            className="block border-t border-neutral-800 px-5 py-3.5 font-mono text-[12px] text-white/70 transition-colors hover:text-white"
          >
            <span className="select-none text-[#ff8200]">→ </span>devsa.community/discord
          </a>
        </div>
        </div>
      </div>

        {/* The other channels, as one line (November 2026). They were six tiles under "And everywhere else DEVSA
            posts", repeating item 3 of What DEVSA Does just above; /follow is the full list. DEVSA TV is credited
            in the branding kit's words: "TVSA, San Antonio's public access channel" (it is the City-run one). id="follow" stays, for "Where to follow" above. */}
        <p id="follow" className="mt-12 max-w-3xl scroll-mt-20 border-t border-gray-200 pt-8 text-base leading-relaxed text-gray-600 md:mt-16">
          DEVSA also posts on Instagram, LinkedIn, X and YouTube; DEVSA TV airs on TVSA, San Antonio&apos;s public access channel; and
          DEVSA FM streams on YouTube.{" "}
          <Link href="/follow" className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
            Every channel
          </Link>
        </p>
      </div>
    </section>
  )
}
