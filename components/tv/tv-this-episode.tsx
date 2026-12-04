import { TV_LISTED } from "@/lib/devsa-tv"

/**
 * "In this episode" (2026-12-03): the episode on air in words, under the television hero, so the page says what's
 * in the show and not only that there is one: the community spotlight, the featured talk and the hosts, each a
 * name and one plain sentence from the episode's YouTube description (lib/devsa-tv.ts). Before this the page had
 * about 120 visible words, and the episode was one clause in the lower third.
 *
 * Plain on purpose: no cards, no tab, no eyebrow, three columns on the bezel's ground. When the episode is on
 * YouTube its chapters can join this, linked to their timestamps.
 */
export function TvThisEpisode() {
  const ep = TV_LISTED.filter((e) => e.status === "airing").at(-1)
  if (!ep) return null
  const items = [
    { label: "Community spotlight", title: ep.spotlight.what, line: ep.spotlight.about, who: `With ${ep.spotlight.who}` },
    { label: "Featured talk", title: ep.talk.title, line: ep.talk.about, who: `${ep.talk.who}, ${ep.talk.role}`, serif: true },
    ...(ep.hosts ? [{ label: "Hosts", title: ep.hosts, line: undefined, who: undefined }] : []),
  ]
  return (
    <section className="bg-[#0e0e0e]" data-bg-type="dark">
      <div className="page-shell py-12 md:py-16">
        <h2 className="text-lg font-semibold text-white">
          In this episode <span className="font-serif font-normal text-white/55">· Episode {ep.n}, {ep.edition}</span>
        </h2>
        <dl className="mt-6 grid gap-8 border-t border-white/10 pt-6 md:grid-cols-3 md:gap-10">
          {items.map((it) => (
            <div key={it.label}>
              <dt className="text-sm text-white/55">{it.label}</dt>
              <dd className={`mt-1 text-xl text-white ${it.serif ? "font-serif" : "font-semibold tracking-[-0.01em]"}`}>{it.title}</dd>
              {it.line && <dd className="mt-2 text-base leading-relaxed text-white/70">{it.line}</dd>}
              {it.who && <dd className="mt-1 text-sm text-white/55">{it.who}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
