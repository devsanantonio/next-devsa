"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"

/**
 * A silent loop of an episode's people (December 2026), for its card on /tv until the episode is on YouTube.
 * Episode 1's is the hosts at the desk, the RowdyHacks spotlight and the featured talk, cut from the broadcast
 * master with no slides and no name graphics, so it reads as the show. Nothing in it is dated.
 *
 * It plays only while on screen, and has a play/pause button: moving content longer than five seconds needs
 * one (WCAG 2.2.2). Under reduced motion it never starts on its own: the poster stays, with the button to play
 * it by choice. The button's icon follows the video's own play and pause events.
 *
 * It was the hero's picture for a day; on 2026-12-03 it moved into the episode card (Jesse), where it shows
 * the episode it comes from.
 */
export function EpisodeLoop({
  src,
  poster,
  label,
  position = "object-center",
}: {
  src: string
  poster: string
  label: string
  /** Where the crop holds when the frame is a different shape from the video: heads, for a wide screen. */
  position?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(true)

  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !v.dataset.userPaused) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.2 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])

  function toggle() {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      delete v.dataset.userPaused
      v.play().catch(() => {})
    } else {
      v.dataset.userPaused = "1"
      v.pause()
    }
  }

  return (
    <>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        aria-label={label}
        className={`absolute inset-0 h-full w-full object-cover ${position}`}
      >
        <source src={src} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? "Play the video" : "Pause the video"}
        className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
      >
        {paused ? <Play className="ml-0.5 h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
      </button>
    </>
  )
}
