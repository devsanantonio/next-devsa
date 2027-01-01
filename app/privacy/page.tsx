import type { Metadata } from "next"
import Link from "next/link"
import { FUNDER_CONTACT } from "@/lib/contact"

/**
 * /privacy (December 2026): what the site collects and why, written from what the code actually does, not from a
 * template. If a form, a service or an email is added or removed, this page changes with it:
 *
 *   RSVPs              app/api/rsvp (name, email, optional stage and organizer question; shared with the event's
 *                      organizers; confirmation, day-before reminder, organizer messages)
 *   newsletter         app/api/newsletter, lib/newsletter.ts (email; signed one-click unsubscribe)
 *   forms              get-involved, call-for-speakers, volunteers, access-request
 *   donations          app/api/donate (Stripe Checkout; the webhook sends the receipt)
 *   sign-in            Firebase Authentication, for organizers and admins only (lib/admin-auth.ts)
 *   analytics          Vercel Web Analytics (components/site-analytics.tsx), cookieless
 *   bot protection     Vercel BotID on public forms (instrumentation-client.ts)
 *   email delivery     Resend
 *
 * The board should review it before any change to what is collected.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"
const DESCRIPTION =
  "What devsa.community collects when you RSVP, subscribe, fill in a form or donate, why, who it is shared with, and how to have it corrected or deleted."

export const metadata: Metadata = {
  title: "Privacy",
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  openGraph: { title: "DEVSA Privacy", description: DESCRIPTION, url: `${siteUrl}/privacy`, siteName: "DEVSA", type: "website", images: [{ url: `${siteUrl}/api/og/home`, width: 1200, height: 630, alt: "Where San Antonio builds" }] },
}

const p = "mt-3 text-base leading-[1.7] text-gray-600"
const ul = "mt-3 list-disc space-y-2 pl-6 text-base leading-[1.6] text-gray-600"
const a = "font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-gray-900"

const SECTIONS = [
  ["collect", "What we collect, and why"],
  ["share", "Who we share it with"],
  ["keep", "How long we keep it"],
  ["choices", "Your choices"],
  ["children", "Children"],
  ["other-sites", "Other sites"],
  ["changes", "Changes"],
] as const

const SHORT = [
  { title: "We don't sell your data", body: "Not to anyone, and nothing here is used for advertising." },
  { title: "RSVPs go to the organizers", body: "The group or partner running an event sees who RSVP'd, to plan the room." },
  { title: "Browsing is anonymous", body: "Analytics count page views without cookies and without identifying you." },
  { title: "Ask, and we'll delete it", body: "Write to us to see, correct or delete what we hold about you." },
]

const mail = `mailto:${FUNDER_CONTACT}?subject=${encodeURIComponent("Privacy request")}`

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-b border-gray-200 py-8">
      <h2 className="text-xl font-semibold tracking-[-0.01em] text-gray-900 md:text-2xl">{title}</h2>
      {children}
    </section>
  )
}

/**
 * Laid out as the code of conduct is (December 2026), so the site's two policy pages match: the title and a short
 * version up front, the full text as numbered-free sections in one column, and a sticky sidebar with the contents
 * and the address for requests. A trust page, so no sprites or motion: plain, readable, easy to check.
 */
export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white pt-28 md:pt-32" data-bg-type="light">
      <div className="page-shell grid gap-12 pb-20 md:pb-28 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <aside className="order-2 lg:order-1 lg:sticky lg:top-28 lg:self-start">
          <nav aria-label="On this page" className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gray-400">On this page</p>
            <ol className="mt-4 space-y-2.5 text-sm text-gray-600">
              <li><a href="#short-version" className="hover:text-gray-900">The short version</a></li>
              {SECTIONS.map(([id, label]) => (
                <li key={id}><a href={`#${id}`} className="hover:text-gray-900">{label}</a></li>
              ))}
            </ol>
          </nav>
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 lg:mt-8">
            <p className="text-sm font-bold text-gray-900">A privacy request?</p>
            <a href={mail} className="mt-3 inline-block break-words text-sm font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
              {FUNDER_CONTACT}
            </a>
            <p className="mt-3 text-xs leading-relaxed text-gray-500">We reply within 30 days.</p>
          </div>
        </aside>

        <article className="order-1 min-w-0 max-w-3xl lg:order-2">
          <h1 className="font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] text-gray-900 md:text-5xl lg:text-6xl">
            Privacy<span className="font-serif font-normal text-gray-500">.</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-gray-600">
            DEVSA is a 501(c)(3) nonprofit in San Antonio, Texas (EIN 99-2066455). This page explains what
            devsa.community collects, why, and what you can ask us to do with it. You can browse the site, the
            calendar and the directory without giving us anything.
          </p>
          <p className="mt-3 text-sm text-gray-500">Effective December 1, 2026.</p>

          <div id="short-version" className="mt-10 scroll-mt-28">
            <h2 className="text-xl font-semibold tracking-[-0.01em] text-gray-900 md:text-2xl">The short version</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {SHORT.map((r) => (
                <div key={r.title} className="rounded-2xl border border-gray-200 p-5">
                  <p className="font-semibold text-gray-900">{r.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{r.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-gray-200">
            <Section id="collect" title="What we collect, and why">
              <ul className={ul}>
                <li>
                  <strong className="text-gray-900">When you RSVP to an event:</strong> your name and email, and, if
                  you answer them, whether you are a student, working in tech or exploring, and the organizer&apos;s own
                  question. We use them to confirm your spot, run the waitlist and check-in, send a reminder the day
                  before, and pass on messages from the event&apos;s organizers. The student / working / exploring
                  answer is only ever reported as totals, never per person.
                </li>
                <li>
                  <strong className="text-gray-900">When you subscribe to the newsletter:</strong> your email. Every
                  newsletter has a one-click unsubscribe link.
                </li>
                <li>
                  <strong className="text-gray-900">When you fill in a form</strong> (Work With Us, a talk proposal, a
                  volunteer sign-up or a request for organizer access): what you type into it, usually your name,
                  email, organization and message, so we can reply.
                </li>
                <li>
                  <strong className="text-gray-900">When you donate:</strong> payment is handled by Stripe. We never
                  see or store your card number; we receive your name, email and the amount, to send your receipt.
                </li>
                <li>
                  <strong className="text-gray-900">When organizers and admins sign in</strong> to manage events, we
                  use Firebase Authentication to confirm their email address. Visitors never need an account.
                </li>
                <li>
                  <strong className="text-gray-900">When you browse:</strong> Vercel Web Analytics counts page views
                  without cookies and without identifying you, and Vercel&apos;s bot protection checks that form
                  submissions come from a person.
                </li>
              </ul>
            </Section>
            <Section id="share" title="Who we share it with">
              <p className={p}>
                We don&apos;t sell or rent personal information, and we don&apos;t use it for advertising. Your RSVP is
                shared with the organizers of that event, the community group or partner running it, so they can plan
                the room and reach attendees about it. Talk proposals go to the organizers of the groups they fit, only
                with your consent. Beyond that, your information is processed only by the services that run the site:
                Vercel (hosting), Google Cloud Firestore and Firebase (storage and sign-in), Resend (email delivery) and
                Stripe (donations). We disclose information if the law requires it.
              </p>
            </Section>
            <Section id="keep" title="How long we keep it">
              <p className={p}>
                We keep RSVPs, form messages and subscriptions while they are useful for running DEVSA&apos;s events and
                programs, and donation records as long as a nonprofit has to keep them. You can ask us to delete yours
                at any time.
              </p>
            </Section>
            <Section id="choices" title="Your choices">
              <p className={p}>
                You can ask us to show you, correct or delete what we hold about you, or to stop emailing you, by
                writing to <a href={mail} className={a}>{FUNDER_CONTACT}</a>. We&apos;ll reply within 30 days.
                Newsletters can also be stopped with the unsubscribe link in any of them.
              </p>
            </Section>
            <Section id="children" title="Children">
              <p className={p}>
                devsa.community isn&apos;t directed at children under 13, and we don&apos;t knowingly collect their
                information. Youth programs on the calendar are run by their own organizers, under their own policies.
              </p>
            </Section>
            <Section id="other-sites" title="Other sites">
              <p className={p}>
                Events often link to registration pages, Discord, Zoom and community groups&apos; own sites. Those have
                their own privacy policies. Conduct at DEVSA events is covered by the{" "}
                <Link href="/code-of-conduct" className={a}>code of conduct</Link>.
              </p>
            </Section>
            <Section id="changes" title="Changes">
              <p className={p}>
                If what we collect changes, we&apos;ll update this page and its effective date. Questions go to the same
                address, or see <Link href="/contact" className={a}>Contact</Link>.
              </p>
            </Section>
          </div>
        </article>
      </div>
    </main>
  )
}
