"use client"

import { useEffect, useRef, useState } from "react"
import { track } from "@vercel/analytics"
import { ArrowUpRight } from "lucide-react"
import { PixelRadio } from "@/components/fm/pixel-radio"
import { GitHubIcon, YouTubeIcon } from "@/components/icons/social-icons"
import { fmWatchUrl, type FmEdition, type FmScene } from "@/lib/devsa-fm"

/**
 * The /fm hero (December 2026): left and right. The words on the left; on the right, a scene from the edition that
 * leads, in its own column at the same height, so the two sit on one line.
 *
 * The scene follows the edition (lib/devsa-fm.ts) and is always one of that edition's own scenes: the DEVSA TV
 * episode 1 desk's Christmas tree through December, episode 2's New Year fireworks through January, then the River
 * Walk at night. It's cropped to 4:3 around its subject (the scenes are 2:1 with their subject in the middle third)
 * and its edges fade into the page, so it reads as a picture set into the page rather than a framed video. It was
 * a full-width background behind the words first; that put the words over the scene and never lined them up.
 *
 * A `wide` scene (A dream in San Antonio's ribbons, December 31, 2026) fills the hero instead, as on that edition's
 * thumbnail: its left side is calm, a veil keeps the words readable, and it fades into the page at the foot. On
 * phones it sits under the words, full width.
 *
 * When a scene's own track is on the site (scene.audio), pressing the radio plays it over the scene: music, no
 * video player. An embedded YouTube player was tried and taken out; the hero keeps the scene. The audio is
 * preload="none", so it loads only on press.
 *
 * The left side ends on two buttons, Watch on YouTube and Build a scene, and the edition's music credit. A
 * player-shaped card for the edition sat above them; the Editions section right below is the same thing larger,
 * so it came out. The radio, the >FM mark in its pixel form (components/fm/pixel-radio.tsx), sits small beside the
 * music credit with its notes rising (perched on the buttons it covered their labels on phones), and becomes the
 * play button when the scene's track is on the site.
 *
 * Under reduced motion the scene waits on its poster and the notes don't rise.
 * Vercel Analytics: fm_sound (on, edition), fm_youtube (edition, from hero).
 */

const START_AT = 12 // the River Walk opens on an empty river; see lib/devsa-fm.ts

const primary =
  "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-white whitespace-nowrap px-3 text-[13px] font-medium text-gray-900 sm:text-sm transition-colors duration-200 hover:bg-gray-100"

const secondary =
  "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 whitespace-nowrap px-3 text-[13px] font-medium text-white/85 sm:text-sm backdrop-blur-sm transition-colors duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white"

// fades on all four sides, wide left and right, light top and bottom: the scenes' near-blacks (some a touch blue)
// melt into the page with no edge showing, and the subject (the tree's trunk, the barge) keeps its foot
const fade = "linear-gradient(to right, transparent 0%, #000 20%, #000 80%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 12%, #000 92%, transparent 100%)"

const wideFade = "linear-gradient(to bottom, transparent 0%, #000 18%, #000 78%, transparent 100%)"

export function FmHero({ edition, scene: shown, children }: { edition: FmEdition; scene: FmScene; children: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = video.current
    if (v && !matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {})
  }, [])

  function toggle() {
    const a = audio.current
    if (!a) return
    const on = a.paused
    if (on) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    else { a.pause(); setPlaying(false) }
    track("fm_sound", { on, edition: edition.key })
  }

  const clip = (className: string) => (
    <video
      ref={video}
      className={className}
      poster={shown.poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={shown.label}
    >
      {[...(shown.sources ?? []), { src: shown.video, type: "video/mp4", media: undefined }].map((s) => (
        <source key={s.src} src={`${s.src}#t=${shown.start ?? START_AT}`} type={s.type} media={s.media} />
      ))}
    </video>
  )

  return (
    <section className="relative isolate overflow-hidden bg-[#0a0a0a]" data-bg-type="dark">
      {shown.audio && <audio ref={audio} src={shown.audio.src} preload="none" loop onPause={() => setPlaying(false)} />}

      <div className="page-shell grid items-center gap-10 pb-12 pt-28 md:pt-32 lg:min-h-[min(100svh,56rem)] lg:grid-cols-2 lg:gap-12 lg:py-24">
        {/* left: the words, the edition, the ways out */}
        <div className="max-w-xl">
          {children}

          {/* The two ways in: the whole edition on YouTube, and the repo. */}
          <div className="mt-10 flex w-full max-w-md gap-2">
            <a
              href={fmWatchUrl(edition)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("fm_youtube", { edition: edition.key, from: "hero" })}
              className={primary}
            >
              <YouTubeIcon className="h-4 w-4 shrink-0 text-[#ff0033]" /> Watch on YouTube
            </a>
            <a href="#build" className={secondary}>
              <GitHubIcon className="h-4 w-4 shrink-0" /> Build a scene
            </a>
          </div>

          {/* The music: the radio, small, notes rising, beside the edition's credit. Once the scene's track is on
              the site, the radio is the play button for music here. */}
          <div className="mt-6 flex items-end gap-3">
            {shown.audio ? (
              <button
                type="button"
                onClick={toggle}
                aria-pressed={playing}
                aria-label={playing ? "Pause the music" : `Play ${shown.audio.title}`}
                className="w-12 shrink-0 rounded-md transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <PixelRadio playing={playing} />
              </button>
            ) : (
              <div aria-hidden className="w-12 shrink-0">
                <PixelRadio />
              </div>
            )}
            <p className="pb-0.5 font-mono text-[11px] uppercase tracking-widest text-white/60">
              {shown.audio ? (
                <span className="mb-1 block normal-case tracking-normal text-sm font-medium text-white">
                  {playing ? `Now playing: ${shown.audio.title}` : "Press the radio for music"}
                </span>
              ) : null}
              {edition.music.href ? (
                <a href={edition.music.href} target="_blank" rel="noopener noreferrer" className="text-white/80 underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-white">
                  {edition.music.credit}
                  <ArrowUpRight className="ml-0.5 inline h-3 w-3 align-[-1px]" />
                </a>
              ) : (
                edition.music.credit
              )}
            </p>
          </div>
        </div>

        {/* right: the scene, cropped 4:3 around its subject, its edges faded into the page */}
        {!shown.wide && (
          <div
            className="relative aspect-4/3 w-full"
            style={{ maskImage: fade, maskComposite: "intersect", WebkitMaskImage: fade, WebkitMaskComposite: "source-in" }}
          >
            {clip("absolute inset-0 h-full w-full object-cover")}
          </div>
        )}
      </div>

      {/* a wide scene: behind the words from lg, under them on phones */}
      {shown.wide && (
        <div
          className="relative aspect-4/3 w-full lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto"
          style={{ maskImage: wideFade, WebkitMaskImage: wideFade }}
        >
          {clip("absolute inset-0 h-full w-full object-cover object-right-top")}
          <div aria-hidden className="absolute inset-0 hidden bg-linear-to-r from-[#0a0a0a] via-[#0a0a0a]/75 via-40% to-transparent to-65% lg:block" />
        </div>
      )}
    </section>
  )
}
