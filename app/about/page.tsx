import type { Metadata } from "next"
import {
  AboutHero,
  FoundingFacts,
  OriginProse,
  TheRecord,
} from "@/components/about/origin-story"
import { MeetTheTeam } from "@/components/partners/meet-the-team"
import { AboutDiscord } from "@/components/about/about-discord"
import { WhatDevsaDoes } from "@/components/about/what-devsa-does"
import { FounderQuote } from "@/components/about/founder-quote"
import { AboutClose } from "@/components/about/about-close"
import { boardMembers, type BoardMember } from "@/data/board"
import { listCommunities } from "@/lib/communities"
import { listPartners } from "@/lib/partners"
import { calendarRecord } from "@/lib/calendar-record"
import { jsonLdScript } from "@/lib/json-ld"
import { discordMembers } from "@/lib/discord-members"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

// Leads with what DEVSA is (the phrase /about's hero and story introduce),
// then what a funder checks: nonprofit status, since when, and who runs it.
const SHORT =
  "Community infrastructure for San Antonio's learners and builders: the calendar, the directory, DEVSA TV and four conferences a year. A 501(c)(3) since 2024."

// What search shows (January 2027), for someone asking what DEVSA is or who runs it: a nonprofit, what it does, and that
// the board and the IRS record are here. SHORT, in the page's own words, stays on the share card. The title is absolute,
// so the layout's template doesn't add DEVSA a second time.
const SEARCH_TITLE = "About DEVSA: Nonprofit Connecting San Antonio's Tech Groups"
const SEARCH_DESCRIPTION =
  "DEVSA is the 501(c)(3) nonprofit connecting San Antonio's learners and builders with its tech groups. Read the story, meet the board and check the record."

export const metadata: Metadata = {
  title: { absolute: SEARCH_TITLE },
  description: SEARCH_DESCRIPTION,
  keywords: ["DEVSA", "about DEVSA", "DEVSA San Antonio", "who runs DEVSA", "DEVSA founder", "Jesse Hernandez DEVSA", "DEVSA board", "DEVSA nonprofit", "DEVSA 501(c)(3)", "EIN 99-2066455", "tech nonprofit San Antonio", "San Antonio tech Discord"],
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About DEVSA — For San Antonio's Learners and Builders",
    description: SHORT,
    url: `${siteUrl}/about`,
    siteName: "DEVSA",
    type: "website",
    images: [
      {
        url: `${siteUrl}/api/og/about`,
        width: 1200,
        height: 630,
        alt: "About DEVSA — community infrastructure for San Antonio's learners and builders",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About DEVSA — For San Antonio's Learners and Builders",
    description: SHORT,
    images: [`${siteUrl}/api/og/about`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

const person = (m: BoardMember) => ({ "@type": "Person", name: m.name, jobTitle: m.role, image: m.image, ...(m.linkedin && { sameAs: [m.linkedin] }) })

/**
 * The page the site did not have.
 *
 * Three things had no parent. The board lived mid-way down /buildingtogether,
 * which is the page about the groups and the partners, so a grantmaker or a
 * sponsor asking "who runs this" had to be sent to an anchor inside an
 * argument aimed at somebody else. The founder's story was nowhere — the
 * homepage carries a quote from him and never says where any of it came from.
 * And /coworking-space has been an orphan since the room closed: nothing in
 * the nav, the footer or any page body links to it, which left a live URL that
 * only search could reach.
 *
 * `async`, so the group count in the story is read from Firestore rather than
 * written down. This file is the sixth place that number would have been
 * hardcoded.
 */
export default async function AboutPage() {
  const [communities, partners, record, discord] = await Promise.all([
    listCommunities(),
    listPartners(),
    calendarRecord(),
    discordMembers(),
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About DEVSA",
            url: `${siteUrl}/about`,
            description: SHORT,
            // The organization with who runs it, from data/board.ts, and what a funder's tool checks. The Organization in
            // app/layout.tsx has the rest.
            mainEntity: {
              "@type": "NGO",
              name: "DEVSA",
              legalName: "DEVSA",
              foundingDate: "2024-03",
              foundingLocation: { "@type": "City", name: "San Antonio, Texas" },
              nonprofitStatus: "https://schema.org/Nonprofit501c3",
              taxID: "99-2066455",
              url: siteUrl,
              founder: person(boardMembers[0]),
              member: boardMembers.map(person),
            },
          }),
        }}
      />
      <main className="min-h-screen bg-white">
        <AboutHero />
        <FoundingFacts
          communityCount={communities.length}
          partnerCount={partners.length}
          eventsSince2024={record?.since2024 ?? null}
        />
        <OriginProse communityCount={communities.length} />
        {/* The founder's one line and the recap video, moved from the homepage (November 2026). */}
        <FounderQuote />
        {/* The story ends on the connective tissue DEVSA added; this lists it, ranked. */}
        <WhatDevsaDoes />
        {/* What the Discord it started as is now, the page "San Antonio tech Discord" can land on, and every other channel DEVSA runs. */}
        <AboutDiscord members={discord} />
        <MeetTheTeam />
        <TheRecord />
        {/* The close: the story's answer, for everyone; the funder's asks stay in the record above. */}
        <AboutClose />
      </main>
    </>
  )
}
