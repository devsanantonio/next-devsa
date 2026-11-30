"use client"

import { motion } from "motion/react"
import Image from "next/image"
import { boardMembers } from "@/data/board"


export function MeetTheTeam() {
  return (
    <section
      id="team"
      className="scroll-mt-20 bg-black border-b border-gray-800"
      data-bg-type="dark"
    >
      <div className="page-shell py-16 sm:py-20 md:py-24 lg:py-28">
        {/* Intro text */}
        <motion.div
          initial={{ y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mb-14 md:mb-20"
        >
          <div className="space-y-4 max-w-3xl">
            {/* Shorter, and saying who (November 2026). It was "A 501(c)(3) Nonprofit Built for Learners and
                Builders.", which repeated the page's headline; the paragraph below carries the 501(c)(3). */}
            <h2 className="text-balance font-sans text-white leading-[0.95] text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-semibold tracking-[-0.03em]">
              Who <span className="text-white/55 font-serif font-normal">Runs It</span>.
            </h2>
          </div>

          <div className="space-y-6 max-w-3xl mt-8">
            {/* Aligned to the homepage and Building Together (November 2026): "the groups run their rooms" is the
                homepage's Rooms line and Building Together's premise, "connect" is the homepage's why ("a city keeps its builders" was here for a day; the origin story says it, once), and
                "partners back that work" is Building Together's "Back the People", said as the promise behind
                "no sales funnel" without repeating the slogan the Building Together hero carries.
                One paragraph, about governance (November 2026). It was two that argued the page's why a fourth
                time ("one constituency… DEVSA is the channel all three meet on") under a title that asks who runs
                it. It keeps the strongest line, the board's one question, says "learners and builders" as the rest
                of the page does, and "back", not "reach": partners back people, they don't buy access to them (the
                same change Building Together's "Back the People" made). Earlier history is in git. */}
            <p className="text-xl md:text-2xl text-white/70 leading-[1.4] font-light">
              The groups run their rooms; a volunteer board runs DEVSA, as a{" "}
              <span className="whitespace-nowrap">501(c)(3)</span>. It holds everything DEVSA does to one test: does
              it connect San Antonio&apos;s <strong className="font-semibold text-white">learners and builders</strong>,
              with each other and with the rooms the groups run? Partners back that work; they don&apos;t buy access
              to the people in it.
            </p>
          </div>
        </motion.div>

        {/* Board members grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 md:gap-8">
          {boardMembers.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group"
            >
              <div className="relative overflow-hidden rounded-2xl aspect-3/4">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-out"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-black/80" />
                <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
                  <h3 className="text-lg md:text-xl font-bold text-white">
                    {member.name}
                  </h3>
                  <p className="text-sm md:text-base text-white/50 font-medium mt-1">
                    {member.role}
                  </p>
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-sm text-white/40 hover:text-white transition-colors mt-2"
                    >
                      LinkedIn &rarr;
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
