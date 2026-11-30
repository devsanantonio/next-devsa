"use client"

import { useState } from "react"
import Image from "next/image"
import { Play } from "lucide-react"
import { MORE_HUMAN_RECAP_VIDEO } from "@/data/events"

/**
 * The founder's line and the More Human Than Human recap, moved here from the homepage's About section in
 * November 2026, when the homepage became the overview. It follows the origin story, so the one quote from the
 * founder sits under the story it comes from, and it says what the story argues: DEVSA is the bridge, not the
 * destination. The quote is about DEVSA, not biography; see origin-story.tsx for why the page avoids the latter.
 *
 * The video loads only on play: the poster is a resized 16:9 frame in public/photos/.
 */
const VIDEO_POSTER = "/photos/about-poster.webp"

export function FounderQuote() {
  const [playing, setPlaying] = useState(false)
  return (
    <section className="w-full bg-white" data-bg-type="light">
      <div className="page-shell grid gap-10 pb-16 md:pb-24 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-gray-900 shadow-2xl ring-1 ring-black/5">
          {playing ? (
            <video autoPlay controls playsInline poster={VIDEO_POSTER} className="absolute inset-0 h-full w-full">
              <source src={MORE_HUMAN_RECAP_VIDEO} type="video/mp4" />
            </video>
          ) : (
            <button
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 h-full w-full cursor-pointer"
              aria-label="Play the More Human Than Human recap"
            >
              <Image
                src={VIDEO_POSTER}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 720px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-black/15 transition-colors duration-300 group-hover:bg-black/5" />
              <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-2xl transition-all duration-300 group-hover:scale-110 group-hover:bg-white md:h-20 md:w-20">
                <Play className="ml-1 h-6 w-6 fill-gray-900 text-gray-900 md:h-7 md:w-7" />
              </span>
            </button>
          )}
        </div>

        <figure className="border-l-4 border-gray-900 pl-6 md:pl-8">
          {/* Geist Serif: people speaking (November 2026). Upright: the face has one weight and no italic, so "italic" would be a browser-made slant. */}
          <blockquote className="font-serif text-2xl leading-[1.35] text-gray-900 md:text-3xl">
            &ldquo;DEVSA is never going to be the final destination. It&apos;s the platform that allows you to find
            your people, to help build your future, to build your network.&rdquo;
          </blockquote>
          <figcaption className="mt-5 text-sm text-gray-600">
            <span className="font-semibold text-gray-900">Jesse Hernandez</span>, founder
          </figcaption>
          <p className="mt-6 text-sm text-gray-600">The video: the More Human Than Human recap.</p>
        </figure>
      </div>
    </section>
  )
}
