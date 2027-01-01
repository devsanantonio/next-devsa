import type { Metadata } from "next"
import Link from "next/link"
import { Handshake, HeartHandshake, Mic, ShieldAlert, Users, MessagesSquare } from "lucide-react"
import { FUNDER_CONTACT } from "@/lib/contact"
import { jsonLdScript } from "@/lib/json-ld"
import { Animated, StickerLink } from "@/components/follow/stickers"

/**
 * /contact (December 2026): how to reach DEVSA, sorted by what the person wants. It points to the right door
 * rather than adding a new form: every one of these already exists (the Work With Us form, organizer access,
 * Give a talk, the donation form, the code of conduct's reporting, the Discord).
 *
 * Built from /follow's parts so it reads as DEVSA: a dark page, the logo's >_ prompt animated beside the title
 * (its still frame under reduced motion), and each door as a DEVSA sticker (components/follow/stickers.tsx):
 * black, a white die-cut edge, the mark's three-colour bar, a slight tilt that straightens on hover. It ends on
 * the one address for everything else. The privacy page, by contrast, stays a plain document on purpose.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"
const DESCRIPTION =
  "How to reach DEVSA, San Antonio's tech community nonprofit: partnerships and sponsorship, running a group, giving a talk, donations, conduct reports and general questions."

const CARD = { url: `${siteUrl}/api/og/contact`, width: 1200, height: 630, alt: "Say hello. There's a door for that. How to reach DEVSA" }

export const metadata: Metadata = {
  // What search shows (January 2027): what DEVSA is, beside its name. A search for how to contact it was answered with the
  // City's Development Services Department, DSD. Absolute, so the layout's template doesn't add DEVSA a second time.
  title: { absolute: "Contact DEVSA, San Antonio's Tech Nonprofit" },
  description:
    "Reach DEVSA, the nonprofit connecting San Antonio's tech groups: partner with us, list your group, give a talk, donate, report a concern or send an email.",
  keywords: ["contact DEVSA", "DEVSA email", "DEVSA San Antonio", "DEVSA nonprofit", "DEVSA press", "partner with DEVSA", "DEVSA"],
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact DEVSA", description: DESCRIPTION, url: `${siteUrl}/contact`, siteName: "DEVSA", type: "website", images: [CARD] },
  twitter: { card: "summary_large_image", title: "Contact DEVSA", description: DESCRIPTION, images: [CARD.url], creator: "@devsatx", site: "@devsatx" },
}

const FROM = "contact"
const icon = "h-6 w-6"
const DOORS = [
  {
    name: "Partner or sponsor",
    handle: "/buildingtogether#get-involved",
    href: "/buildingtogether#get-involved",
    note: "A pop-up, a conference or a program: tell us in the Work With Us form. We reply within a few days.",
    icon: <Handshake className={icon} />,
  },
  {
    name: "Run a group",
    handle: "/organizers",
    href: "/organizers",
    note: "List your group's events on the calendar and run its page in the directory.",
    icon: <Users className={icon} />,
  },
  {
    name: "Give a talk",
    handle: "/give-a-talk",
    href: "/give-a-talk",
    note: "Every group looking for speakers right now, and an open pool. First talks welcome.",
    icon: <Mic className={icon} />,
  },
  {
    name: "Donate",
    handle: "/buildingtogether#donate",
    href: "/buildingtogether#donate",
    note: "DEVSA is a 501(c)(3) (EIN 99-2066455). You'll get a receipt by email.",
    icon: <HeartHandshake className={icon} />,
  },
  {
    name: "Report a concern",
    handle: "/code-of-conduct#report",
    href: "/code-of-conduct#report",
    note: "How to report under the code of conduct. In immediate danger, call 911 first.",
    icon: <ShieldAlert className={icon} />,
  },
  {
    name: "Talk with the community",
    handle: "/discord",
    href: "/discord",
    note: "Where San Antonio's learners and builders talk between the meetups.",
    icon: <MessagesSquare className={icon} />,
  },
]
const TILTS = [-1.5, 1, -0.5, 1.5, -1, 0.5]

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] pt-28 text-white md:pt-32" data-bg-type="dark">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "ContactPage",
            name: "Contact DEVSA",
            url: `${siteUrl}/contact`,
            description: DESCRIPTION,
            mainEntity: {
              "@type": "NGO",
              name: "DEVSA",
              url: siteUrl,
              disambiguatingDescription: "A nonprofit for San Antonio's tech groups. Not the City of San Antonio's Development Services Department (DSD).",
              contactPoint: { "@type": "ContactPoint", contactType: "General inquiries", email: FUNDER_CONTACT, url: `${siteUrl}/contact`, availableLanguage: "English" },
            },
          }),
        }}
      />
      <div className="page-shell pb-20 md:pb-28">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-sans text-4xl font-semibold leading-[0.95] tracking-[-0.03em] md:text-5xl lg:text-6xl">
              Contact <span className="font-serif font-normal text-white/55">DEVSA</span>.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-white/70 md:text-xl">
              DEVSA is community infrastructure for San Antonio&apos;s learners and builders, run by a volunteer
              board. Pick the door that fits what you have in mind.
            </p>
          </div>
          <Animated
            src="/follow/prompt.webp"
            still="/follow/prompt-still.webp"
            alt=""
            className="hidden w-36 rotate-3 drop-shadow-[0_8px_14px_rgba(0,0,0,.55)] md:block"
          />
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {DOORS.map((d, i) => (
            <StickerLink key={d.name} from={FROM} tilt={TILTS[i]} external={false} {...d} />
          ))}
        </ul>

        <div className="mt-16 border-t border-white/10 pt-10">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] md:text-3xl">Everything else</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70 md:text-lg">
            Press, records requests, privacy questions or anything not covered above:{" "}
            <a
              href={`mailto:${FUNDER_CONTACT}`}
              className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
            >
              {FUNDER_CONTACT}
            </a>
            . DEVSA has no office; its events happen in partner venues across San Antonio, on the{" "}
            <Link href="/events" className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
              community calendar
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  )
}
