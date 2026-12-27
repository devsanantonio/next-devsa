import { tvDate, tvEpisodes, tvWatchUrl, type TvEpisode } from "@/lib/devsa-tv"

/**
 * "In this episode" (2026-12-03): the episode on air in words, under the television hero, so the page says what's
 * in the show and not only that there is one: the community spotlight, the featured talk and the hosts, each a
 * name and one plain sentence from the episode's YouTube description (lib/devsa-tv.ts). Before this the page had
 * about 120 visible words, and the episode was one clause in the lower third.
 *
 * The other episodes follow it in the same shape (2026-12-27): the next one with its dates until it airs, then the
 * earlier ones with their video. Which is which comes from the dates, so nothing here changes on air day.
 *
 * Plain on purpose: no cards, no tab, no eyebrow, three columns on the bezel's ground.
 */
function Episode({ ep, heading, watchable, coming }: { ep: TvEpisode; heading: string; watchable: boolean; coming?: boolean }) {
  const items = [
    { label: "Community spotlight", title: ep.spotlight.what, line: ep.spotlight.about, who: `With ${ep.spotlight.who}` },
    { label: "Featured talk", title: ep.talk.title, line: ep.talk.about, who: `${ep.talk.who}, ${ep.talk.role}`, serif: true },
    ...(ep.hosts ? [{ label: "Hosts", title: ep.hosts, line: undefined, who: undefined }] : []),
  ]
  return (
    <section aria-labelledby={`tv-episode-${ep.n}`}>
      <h2 id={`tv-episode-${ep.n}`} className="text-lg font-semibold text-white">
        {heading} <span className="font-serif font-normal text-white/55">· Episode {ep.n}, {ep.edition}</span>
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
      <p className="mt-8 text-base leading-relaxed text-white/70">
        {coming && <>On TVSA from {tvDate(ep.airs)}. </>}
        {ep.youtubeId && !watchable && ep.onYoutube && <>Premieres on YouTube {tvDate(ep.onYoutube)}, Central time. </>}
        {ep.youtubeId && (
          <a
            href={tvWatchUrl(ep.youtubeId)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
          >
            {watchable ? `Watch Episode ${Number(ep.n)} on YouTube` : "Set a reminder"}
          </a>
        )}
      </p>
    </section>
  )
}

export function TvThisEpisode() {
  const { onAir, coming, earlier, watchable } = tvEpisodes()
  if (!onAir && !coming.length) return null
  return (
    <div className="bg-[#0e0e0e]" data-bg-type="dark">
      <div className="page-shell space-y-14 py-12 md:space-y-20 md:py-16">
        {onAir && <Episode ep={onAir} heading="In this episode" watchable={watchable(onAir)} />}
        {coming.map((e) => (
          <Episode key={e.n} ep={e} heading="Coming next" watchable={watchable(e)} coming />
        ))}
        {earlier.map((e) => (
          <Episode key={e.n} ep={e} heading="Earlier" watchable={watchable(e)} />
        ))}
      </div>
    </div>
  )
}
