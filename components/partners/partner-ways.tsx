"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { GetInvolvedForm } from "@/components/get-involved/get-involved-form"
import type { GetInvolvedPath } from "@/lib/get-involved"
import { logoOnLight, logoSrcOnLight } from "@/lib/logo-invert"

/**
 * The in-kind partners shown under the form, in this order (Jesse, November 2026): the proof for a section about
 * working with DEVSA. A fixed list, on purpose; it was every partner in Firestore, then four role groups, which was
 * too much to read. A partner added in the admin gets its page and its place in the directory, and joins this row
 * only when its id is added here. TVSA, 434 MEDIA, The Creative Futures, Learn2AI and The AI Cowboys stay partners
 * everywhere else. It sat under "Back the People Doing the Work" until that section turned to tech companies.
 */
const LISTED = [
  "geekdom",
  "utsa",
  "launchsa",
  "project-quest",
  "tech-bloc",
  "pytexas",
  "bsides",
  "txlf",
  "youth-code-jam",
  "learnopentech",
  "sastw",
]

/**
 * A partner mark sized by area, not by box (Jesse found some logos bigger than others, November 2026). Fitting every
 * mark to one box gave a wide wordmark like Geekdom the full width and a square badge or a stacked lockup the full
 * height, so they read at very different sizes. Each mark gets the same area instead, from its own proportions:
 * a 4:1 wordmark lands about 100x25, a square badge at the 44px cap. Until the file loads it falls back to the box.
 */
const LOGO_AREA = 2600
function PartnerMark({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [ratio, setRatio] = useState<number | null>(null)
  const size = ratio ? { width: Math.min(Math.sqrt(LOGO_AREA * ratio), 128), height: Math.min(Math.sqrt(LOGO_AREA / ratio), 44) } : undefined
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      // The ref catches a file that loaded before hydration, when onLoad has already fired.
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0 && el.naturalHeight > 0) setRatio(el.naturalWidth / el.naturalHeight)
      }}
      onLoad={(e) => {
        const { naturalWidth: w, naturalHeight: h } = e.currentTarget
        if (w > 0 && h > 0) setRatio(w / h)
      }}
      style={size}
      className={`max-h-full max-w-full object-contain ${className}`}
    />
  )
}

/**
 * Work With Us: the form, with the partners already working with DEVSA under it (rebuilt November 2026).
 *
 * It was "Five Ways to Work With Us", a numbered list of the five ways beside the form, each with a real example.
 * The form's first field already asks the same question with the same five ways (PARTNER_WAYS in lib/get-involved.ts,
 * plus "Something else"), so the list was the dropdown printed twice, and beside the form it read as busy (Jesse).
 * The examples it carried live on in git; the partner row under the form is the proof now.
 *
 * Left: the title, one line on what happens when you write, and the partners. Right: the form. A link with ?path= and ?way= still
 * opens the form with a choice made (the old /get-involved redirects here with them).
 */
export function PartnerWays({
  initialPath = "partner",
  initialWay = "",
  partners = [],
}: {
  initialPath?: GetInvolvedPath
  initialWay?: string
  partners?: { id: string; name: string; logo: string; type?: "community" | "partner" }[]
}) {
  const listed = LISTED.map((id) => partners.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p)
  return (
    <section
      id="get-involved"
      className="flex w-full scroll-mt-20 flex-col justify-center bg-white py-14 md:py-16 lg:min-h-[calc(100svh-48px)] lg:py-8"
      data-bg-type="light"
    >
      <div className="page-shell w-full">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16">
          <motion.div initial={{ y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <h2 className="text-balance font-sans text-gray-900 leading-[0.95] text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[-0.03em]">
              Work <span className="text-gray-500 font-serif font-normal">With Us</span>.
            </h2>
            {/* The reply promise is the form's own confirmation, so the page says nothing the team can't keep. */}
            <p className="mt-6 max-w-md text-pretty text-lg leading-[1.45] text-gray-600 md:text-xl">
              List your events, host with a group, run a program or co-design a pop-up. Tell us what you have in mind,
              and the DEVSA team will reply, usually within a few days.
            </p>
            {/* The partners, under the line rather than across the foot of the section (Jesse, November 2026): a
                row of eleven under the form made the section taller than a MacBook Air's window, and this column
                had the room. Each mark is sized by area (PartnerMark) and links to the partner's page. */}
            {listed.length > 0 && (
              <div className="mt-8 max-w-xl border-t border-gray-200 pt-5">
                <p className="text-sm font-semibold text-gray-900">Already working with DEVSA</p>
                <ul className="mt-4 grid grid-cols-3 items-center gap-x-6 gap-y-4 sm:grid-cols-4">
                  {listed.map((p) => (
                    <li key={p.id}>
                      <a href={`/buildingtogether/${p.id}`} title={p.name} className="flex h-11 items-center justify-center transition-opacity hover:opacity-70">
                        <PartnerMark
                          src={logoSrcOnLight({ ...p, type: "partner" }, p.logo)}
                          alt={p.name}
                          className={logoOnLight({ ...p, type: "partner" })}
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="scroll-mt-24"
          >
            {/* Keyed on the choice, so a link on this same page (Back the People's "Sponsor a pop-up", the conference
                row) remounts the form with the new way chosen; its state is only seeded on mount. */}
            <GetInvolvedForm key={`${initialPath}:${initialWay}`} initialPath={initialPath} initialWay={initialWay} />
          </motion.div>
        </div>

      </div>
    </section>
  )
}
