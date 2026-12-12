"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { conferences } from "@/data/conferences"
import { getCampaign, type CampaignKey } from "@/lib/campaigns"
import { CampaignName, CampaignText } from "@/components/partners/campaign-name"

/**
 * What a donation pays for, read from the source rather than written down.
 *
 * This said "PySanAntonio, the More Human Than Human conference, and monthly
 * community workshops". By then DEVSA ran four conferences and the homepage
 * said so in a headline — so a reader who scrolled from "Four Conferences.
 * Built Here." to the donation ask met a smaller organization than the one
 * they had just been shown, with The Model and Access Granted missing even
 * though both have their own event page billed as DEVSA-led.
 *
 * Naming them from data/conferences.ts is the fix that holds: the same list
 * that builds the portfolio builds this sentence, so adding a fifth cannot
 * leave this behind. Hardcoding a count is how the footer came to publish nine
 * of twenty-three groups.
 *
 * The calendar and the directory are named because they were missing
 * altogether, and they are the most defensible thing a dollar sustains — the
 * rest of the site leads with them as what DEVSA actually provides.
 *
 * The closing line names who it is all for, which is what MeetTheTeam and
 * PartnerCta also now name: the active builders. Partners want access to
 * them, the groups want to be found by them, and the builders are looking for
 * the groups. A donation keeps the channel those three meet on open, and that
 * is a better reason to give than a list of line items.
 *
 * "monthly community workshops" is gone rather than rewritten. Nothing in the
 * repo verifies it still runs, and an unverifiable claim does not belong in a
 * donation ask. It is still in components/about-devsa.tsx and app/page.tsx if
 * it turns out to be true and wanted back.
 */
const COUNT_WORD = ["no", "one", "two", "three", "four", "five", "six", "seven"]


const PRESET_AMOUNTS = [50, 100, 250, 500]

/**
 * `campaign` comes from a campaign page's link (?campaign=<key>, read and
 * validated by the page). The form says plainly where the gift is going and
 * lets the donor make it a general gift instead — a designation the donor
 * never saw would be no better than none.
 */
export function DonationCta({ campaign }: { campaign?: CampaignKey } = {}) {
  const [designated, setDesignated] = useState(Boolean(campaign))
  const [selectedAmount, setSelectedAmount] = useState(100)
  const [customAmount, setCustomAmount] = useState("")
  const [isCustom, setIsCustom] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const donationAmount = isCustom ? Number(customAmount) : selectedAmount

  const handleDonate = async () => {
    if (!donationAmount || donationAmount < 5 || donationAmount > 10000) {
      setError("Please enter an amount between $5 and $10,000")
      return
    }

    setError("")
    setIsSubmitting(true)

    try {
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: donationAmount,
          name: name || undefined,
          email: email || undefined,
          campaign: designated ? campaign : undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong")
      }

      if (data.url) {
        window.location.href = data.url
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
      setIsSubmitting(false)
    }
  }

  return (
    <section id="donate" className="flex scroll-mt-20 flex-col justify-center bg-black lg:min-h-[calc(100svh-48px)]" data-bg-type="dark">
      <div className="page-shell w-full py-16 sm:py-20 md:py-24 lg:py-12">
        <div className="grid grid-cols-1 items-center lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left: intro text */}
          <motion.div
            initial={{ y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-7xl"
          >
            {/* Rebuilt November 2026: four parts where there were eight. Where the money goes, the record as the one
                visual, and what's next. The conference list, the two-item "next" list and the receipt line went (the
                receipt is in the form's fine print, where people read it as they give). */}
            <h2 className="font-sans text-white leading-[0.95] text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-semibold tracking-[-0.03em]">
              Keep the <span className="text-white/50 font-serif font-normal">Momentum</span> Going.
            </h2>

              {designated && campaign ? (
                <>
                  <p className="text-xl md:text-2xl text-white/70 leading-[1.4] font-light">
                    This campaign funds{" "}
                    <strong className="font-semibold text-white">
                      <CampaignName campaign={campaign} />
                    </strong>
                    : {getCampaign(campaign).summary}.
                  </p>
                  <p className="text-base md:text-lg text-white/70 leading-relaxed">
                    {getCampaign(campaign).goal && (
                      <>
                        The goal is{" "}
                        <strong className="font-semibold text-white">
                          {getCampaign(campaign).goal?.amount}
                        </strong>
                        , {getCampaign(campaign).goal?.covers}.{" "}
                      </>
                    )}
                    <CampaignText campaign={campaign} text={getCampaign(campaign).ifUnfunded} />{" "}
                    <Link
                      href={getCampaign(campaign).href}
                      className="font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
                    >
                      How <CampaignName campaign={campaign} /> works
                    </Link>
                  </p>
                </>
              ) : (
              <p className="mt-6 max-w-xl text-xl md:text-2xl text-white/75 leading-[1.4] font-light">
                Every dollar goes to what DEVSA runs: the channels, the calendar every group publishes to, and{" "}
                {COUNT_WORD[conferences.length] ?? conferences.length} conferences a year.
              </p>
              )}

            {/* The record, from the roundtable deck: the first time DEVSA measured its own work. 2024 and 2025 are the
                Luma record; 600+ is the figure /about and the homepage read from lib/calendar-record.ts. */}
            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-6 border-y border-white/10 py-6">
              {[
                { n: "214", l: "events in 2024" },
                { n: "204", l: "events in 2025" },
                { n: "600+", l: "since 2024" },
              ].map((f) => (
                <div key={f.l} className="flex flex-col-reverse">
                  <dt className="mt-1 text-sm text-white/60">{f.l}</dt>
                  <dd className="text-4xl font-semibold tabular-nums tracking-[-0.02em] text-white md:text-5xl">{f.n}</dd>
                </div>
              ))}
            </dl>

            {/* What giving makes possible next. Food and drinks are deliberately not named (memory: funding
                priorities). */}
            <p className="mt-8 max-w-xl text-base md:text-lg text-white/70 leading-relaxed">
              2027 is about being <span className="font-serif text-white">more intentional, not just more</span>: a
              full-time director and team, and bigger rooms like Stable Hall.
            </p>
          </motion.div>

          {/* Right: donation form */}
          <motion.div
            initial={{ y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex items-center"
          >
            <div className="w-full max-w-3xl rounded-2xl bg-white/4 border border-white/8 p-6 sm:p-8 space-y-6">
              {campaign && (
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-lg border border-white/10 bg-white/4 px-4 py-3">
                  <p className="text-sm text-white/70">
                    {designated ? (
                      <>
                        Your gift goes to{" "}
                        <span className="font-semibold text-white">
                          <CampaignName campaign={campaign} />
                        </span>
                        .
                      </>
                    ) : (
                      "General gift to DEVSA."
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDesignated(!designated)}
                    className="cursor-pointer text-sm font-medium text-white/55 underline underline-offset-4 transition-colors hover:text-white"
                  >
                    {designated ? (
                      "Give generally instead"
                    ) : (
                      <>
                        Give to <CampaignName campaign={campaign} />
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Amount selection */}
              <div>
                <label className="block text-sm font-medium text-white/50 mb-3">
                  Select amount
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setSelectedAmount(amt)
                        setIsCustom(false)
                        setError("")
                      }}
                      className={`cursor-pointer rounded-lg py-3 text-sm font-semibold transition-all ${
                        !isCustom && selectedAmount === amt
                          ? "bg-[#ef426f] text-white"
                          : "bg-white/6 text-white/60 hover:bg-white/10 hover:text-white/80"
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom amount */}
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCustom(true)
                    setError("")
                  }}
                  className={`cursor-pointer text-sm font-medium transition-colors ${
                    isCustom
                      ? "text-[#ef426f]"
                      : "text-white/55 hover:text-white/75"
                  }`}
                >
                  Custom amount
                </button>
                {isCustom && (
                  <div className="mt-2 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 text-sm font-medium">
                      $
                    </span>
                    <input
                      type="number"
                      min={5}
                      max={10000}
                      placeholder="Enter amount"
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value)
                        setError("")
                      }}
                      className="w-full rounded-lg bg-white/6 border border-white/10 text-white pl-7 pr-4 py-3 text-sm placeholder:text-white/50 focus:outline-none focus:border-[#ef426f]/50 focus:ring-1 focus:ring-[#ef426f]/30"
                    />
                  </div>
                )}
              </div>

              {/* Name (optional) */}
              <div>
                <label className="block text-sm font-medium text-white/50 mb-2">
                  Name{" "}
                  <span className="text-white/50 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg bg-white/6 border border-white/10 text-white px-4 py-3 text-sm placeholder:text-white/50 focus:outline-none focus:border-[#ef426f]/50 focus:ring-1 focus:ring-[#ef426f]/30"
                />
              </div>

              {/* Email (optional) */}
              <div>
                <label className="block text-sm font-medium text-white/50 mb-2">
                  Email{" "}
                  <span className="text-white/50 font-normal">
                    (for receipt)
                  </span>
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg bg-white/6 border border-white/10 text-white px-4 py-3 text-sm placeholder:text-white/50 focus:outline-none focus:border-[#ef426f]/50 focus:ring-1 focus:ring-[#ef426f]/30"
                />
              </div>

              {/* Error */}
              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}

              {/* Donate button */}
              <button
                type="button"
                onClick={handleDonate}
                disabled={isSubmitting}
                className="cursor-pointer w-full flex items-center justify-center gap-2 rounded-xl bg-[#ef426f] hover:bg-[#d93a62] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 text-base transition-colors"
              >
                {isSubmitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>Donate ${donationAmount || "..."}</>
                )}
              </button>

              <p className="text-xs text-white/50 text-center leading-relaxed">
                Secure payment via Stripe. DEVSA is a 501(c)(3), and you&apos;ll get a receipt by email for your
                records.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
