"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"

/**
 * DEVSA TV's first session at the TVSA studios (November 2026): the two episodes it recorded, then the photos
 * and clips from the day, and the people who gave their time.
 *
 * What it may say, and where each fact comes from:
 * - "Airing on TVSA" is the credit wording TVSA agreed to, and DEVSA has TVSA's permission to share content from
 *   the studio (Jesse, 2026-11-29). Twice a week, a morning and an evening slot, through TVSA's distribution on
 *   Spectrum, AT&T and Grande; every episode also premieres on DEVSA's YouTube. All from DEVSA's own thank-you
 *   post. No air times yet, so none here.
 * - Each episode's spotlight and featured talk come from its run of show (~/Downloads/DEVSA-TV/), with the
 *   spotlight guests as the thank-you post names them.
 * - The thank-yous are the post's, in its order. Only Patrick Robinson is named in a photo, because only he was
 *   identified (the desk shot); the group photo is captioned without matching names to faces.
 *
 * Each episode card's picture is that episode's desk-monitor loop, DEVSA's graphic on the TV in the front of
 * TVSA's desk. The media in public/tv/first-session/ was re-encoded with all metadata stripped: the phone
 * originals carry GPS coordinates.
 */

/** A silent loop that plays only while on screen, and not at all under reduced motion (the poster stays). */
function LoopVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.25 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      aria-hidden
      className={className}
    >
      <source src={src} type="video/mp4" />
    </video>
  )
}

const eyebrow = "text-sm md:text-base font-medium uppercase tracking-[0.2em] text-white/50"
const h2 = "mt-5 text-balance font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-white md:text-5xl lg:text-6xl xl:text-7xl"
const M = "/tv/first-session"

const EPISODES = [
  {
    n: "01",
    when: "December 2026",
    edition: "Holiday edition",
    desk: "desk-christmas",
    spotlight: { what: "RowdyHacks", who: "Alekzander Brysch" },
    talk: { title: "What is a Software Factory?", who: "Patrick Robinson", role: "Staff Engineer, Lean TECHniques" },
  },
  {
    n: "02",
    when: "January 2027",
    edition: "New Year edition",
    desk: "desk-new-year",
    spotlight: { what: "DreamWeek San Antonio", who: "Francisco Trejo" },
    talk: { title: "Making AI adoption stick", who: "Daniel Ward", role: "Software Consultant, Lean TECHniques" },
  },
]

export function TvEpisodes() {
  return (
    <section id="episodes" className="scroll-mt-20 bg-[#161616]" data-bg-type="dark">
      <div className="page-shell border-t border-white/10 py-16 md:py-24">
        <p className={eyebrow}>Recorded at the TVSA studios</p>
        <h2 className={h2}>
          The First Two <span className="font-serif font-normal text-white/50">Episodes</span>.
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
          Airing twice a week on TVSA, in a morning and an evening slot, on Spectrum, AT&amp;T and Grande. Each one
          premieres on DEVSA&apos;s YouTube too.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {EPISODES.map((ep) => (
            <article key={ep.n} className="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900">
              {/* The episode's desk-monitor graphic, as it ran on the TV in the front of the desk. */}
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <LoopVideo src={`${M}/${ep.desk}.mp4`} poster={`${M}/${ep.desk}-poster.webp`} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col gap-5 p-6 md:p-8">
                <div>
                  <p className="text-sm font-semibold text-white/60">
                    Episode {ep.n} · {ep.when}
                  </p>
                  <h3 className="mt-2 text-3xl font-semibold tracking-[-0.01em] text-white">{ep.edition}</h3>
                </div>
                <dl className="grid gap-4 border-t border-white/10 pt-5 text-base">
                  <div>
                    <dt className="text-sm text-white/55">Community spotlight</dt>
                    <dd className="mt-1 text-white">
                      {ep.spotlight.what}
                      <span className="text-white/60">, with {ep.spotlight.who}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-white/55">Featured talk</dt>
                    <dd className="mt-1 text-white">
                      <span className="font-serif text-lg">{ep.talk.title}</span>
                      <span className="block text-white/60">
                        {ep.talk.who}, {ep.talk.role}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm text-white/55">Each episode&apos;s card shows its desk graphic, the one DEVSA put on the TV in the front of the desk.</p>
      </div>
    </section>
  )
}

const THANKS = [
  { name: "Zaquariah Holland" },
  { name: "Patrick Robinson" },
  { name: "Daniel Ward" },
  { name: "Alekzander Brysch", with: "RowdyHacks" },
  { name: "Francisco Trejo", with: "DreamWeek San Antonio" },
]

/** One photo or clip in the grid. `wide` spans two columns and fills the row the portrait items set. */
function Tile({ children, wide, caption }: { children: React.ReactNode; wide?: boolean; caption?: string }) {
  return (
    <figure className={`relative overflow-hidden rounded-2xl bg-neutral-900 ${wide ? "col-span-2 aspect-4/3 lg:aspect-auto" : "aspect-3/4"}`}>
      {children}
      {caption && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-4 pb-3 pt-10 text-sm font-medium text-white">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

export function TvBehindTheScenes() {
  return (
    <section id="behind-the-scenes" className="scroll-mt-20 bg-[#161616]" data-bg-type="dark">
      <div className="page-shell border-t border-white/10 py-16 md:py-24">
        <p className={eyebrow}>Behind the scenes</p>
        <h2 className={h2}>
          The First Session, <span className="font-serif font-normal text-white/50">November 2026</span>.
        </h2>

        <div className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Tile wide caption="Patrick Robinson at the desk">
            <Image src={`${M}/patrick-at-the-desk.webp`} alt="Patrick Robinson at the DEVSA TV desk in the TVSA studio, the episode 1 tree on the monitor in front of him" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </Tile>
          <Tile>
            <LoopVideo src={`${M}/studio-walk.mp4`} poster={`${M}/studio-walk-poster.webp`} className="absolute inset-0 h-full w-full object-cover" />
          </Tile>
          <Tile>
            <Image src={`${M}/desk-wide.webp`} alt="The TVSA studio set, with the DEVSA TV desk and its monitor" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
          </Tile>
          <Tile wide caption="The crew at the TVSA studios">
            <Image src={`${M}/crew.webp`} alt="A group selfie at the desk in the TVSA studio, on the day the first two episodes were recorded" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-top" />
          </Tile>
          <Tile>
            <LoopVideo src={`${M}/camera-floor.mp4`} poster={`${M}/camera-floor-poster.webp`} className="absolute inset-0 h-full w-full object-cover" />
          </Tile>
          <Tile>
            <Image src={`${M}/behind-camera.webp`} alt="The studio floor from behind a camera, the set lit blue" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
          </Tile>
        </div>

        {/* The thank-yous, as DEVSA's post gave them. */}
        <div className="mt-14 grid gap-10 border-t border-white/10 pt-10 md:grid-cols-2 md:gap-16">
          <div>
            <h3 className="text-2xl font-semibold tracking-[-0.01em] text-white md:text-3xl">Thank you, TVSA.</h3>
            <p className="mt-4 max-w-md font-serif text-xl leading-relaxed text-white/80">
              To Francisco Navarro, MPA, and the TVSA team, for helping DEVSA get up and running.
            </p>
          </div>
          <div>
            <h3 className="text-2xl font-semibold tracking-[-0.01em] text-white md:text-3xl">
              And to the volunteers.
            </h3>
            <p className="mt-4 max-w-md font-serif text-xl leading-relaxed text-white/80">
              For giving their time to bring the first two episodes to life:
            </p>
            <ul className="mt-5 grid gap-2 font-serif text-xl text-white">
              {THANKS.map((t) => (
                <li key={t.name}>
                  {t.name}
                  {t.with && <span className="text-white/60"> · {t.with}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
