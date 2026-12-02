import Image from "next/image"

/**
 * "The room": a conference's photographs after its schedule (December 2026). Shared by The Model, PySanAntonio
 * and Access Granted so all three end the same way. The label is the one brand touch: a page can pass its own
 * (The Model passes its lavender "//" label); otherwise it is plain mono.
 *
 * On desktop, a three-column grid. Each photo takes a shape, and the page orders them into even rows:
 *
 *   lead     full width at 2:1, to open or close the grid
 *   wide     two columns at 3:2, beside one `tall`
 *   tall     one column, taking its height from the `wide` beside it, so the two bottoms line up exactly
 *            (two columns at 3:2 come out a few pixels taller than one at 3:4, by the gap)
 *   portrait one column at 3:4, three to a row
 *
 * On a phone it is a swipe row, every tile the same height, the next one showing at the edge.
 *
 * Alt text says only what is plainly in each frame and names no one; a photo's subject is confirmed before it
 * is asserted.
 */
export type GalleryPhoto = { src: string; alt: string; shape: "lead" | "wide" | "tall" | "portrait" }

const SHAPE = {
  lead: "w-[85vw] md:col-span-3 md:aspect-[2/1] md:w-auto",
  wide: "w-[75vw] md:col-span-2 md:aspect-[3/2] md:w-auto",
  tall: "aspect-[3/4] md:aspect-auto",
  portrait: "aspect-[3/4]",
}
const SIZES = {
  lead: "(max-width: 768px) 85vw, 1280px",
  wide: "(max-width: 768px) 75vw, 860px",
  tall: "(max-width: 768px) 240px, 420px",
  portrait: "(max-width: 768px) 240px, 420px",
}

/**
 * One even treatment for every conference gallery (December 2026), so photos from different cameras (a
 * photographer's set, iPhone shots, stills from phone video) sit together on a dark page: slightly darker and
 * less saturated at rest, easing to the photo as shot on hover. Touch screens never hover, so there they stay
 * muted; the change is small enough that nothing is lost.
 */
const MUTED =
  "brightness-[0.82] saturate-[0.75] transition-[filter] duration-500 group-hover:brightness-100 group-hover:saturate-100 motion-reduce:transition-none"

export function ConferenceGallery({
  label = "The room, 2026",
  photos,
}: {
  /** A string renders in the plain mono label; pass an element for a brand's own. */
  label?: React.ReactNode
  photos: GalleryPhoto[]
}) {
  return (
    <section className="page-shell pb-16 md:pb-24">
      {typeof label === "string" ? (
        <p className="font-mono text-[11px] uppercase tracking-widest text-white/55">{label}</p>
      ) : (
        label
      )}
      <div className="relative -mx-6 mt-5 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
        {photos.map((p) => (
          <figure
            key={p.src}
            className={`group relative h-80 shrink-0 snap-start overflow-hidden rounded-xl border border-white/10 md:h-auto ${SHAPE[p.shape]}`}
          >
            <Image
              src={p.src}
              alt={p.alt}
              fill
              sizes={SIZES[p.shape]}
              className={`object-cover ${MUTED}`}
            />
          </figure>
        ))}
      </div>
    </section>
  )
}
