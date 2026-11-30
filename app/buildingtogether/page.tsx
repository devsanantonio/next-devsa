import { Metadata } from "next"
import { GroupsHero } from "@/components/partners/groups-hero"
import {
  LogoShowcase,
  type LogoItem,
} from "@/components/partners/logo-showcase"
import { listCommunities, listCommunityProfiles } from "@/lib/communities"
import { topicFilters } from "@/lib/community-topics"
import { listPartners } from "@/lib/partners"
import { StudentLeaders } from "@/components/partners/student-leaders"
import { HowWeHelp } from "@/components/partners/how-we-help"
import { PartnerCta } from "@/components/partners/partner-cta"
import { PartnerWays } from "@/components/partners/partner-ways"
import { PARTNER_WAY_KEYS, type GetInvolvedPath } from "@/lib/get-involved"
import { DonationCta } from "@/components/partners/donation-cta"
import { ScrollToHash } from "@/components/scroll-to-hash"
import { toCampaignKey } from "@/lib/campaigns"
import { jsonLdScript } from "@/lib/json-ld"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

export const metadata: Metadata = {
  title: "Building Together: Groups, Partners and Sponsors",
  description: "San Antonio's tech groups and student orgs in one directory, and the ways in: partner with DEVSA, sponsor a pop-up or conference, or donate.",
  keywords: [
    "San Antonio tech communities",
    "tech groups San Antonio",
    "developer communities SA",
    "tech partners San Antonio",
    "Python community San Antonio",
    "AI community San Antonio",
    "cybersecurity community SA",
    "game dev San Antonio",
    "tech networking groups",
    "DEVSA partners",
    "San Antonio tech organizations",
    "tech nonprofits San Antonio",
    "join tech community SA",
    "Alamo City developers",
    "South Texas tech community",
    // For partners, sponsors, students and parents, who reach this page
    // looking for a way in rather than a meetup.
    "partner with DEVSA",
    "sponsor a tech event San Antonio",
    "tech partnership San Antonio",
    "student tech groups San Antonio",
    "UTSA tech student groups",
    "cybersecurity groups San Antonio",
    "Linux San Antonio",
    "Python San Antonio",
    "AI agents San Antonio",
    "San Antonio tech Discord",
    "community infrastructure San Antonio",
  ],
  alternates: {
    canonical: "/buildingtogether",
  },
  openGraph: {
    title: "Building Together: Groups, Partners and Sponsors | DEVSA",
    description: "San Antonio's tech groups and student orgs in one directory, and the ways in: partner with DEVSA, sponsor a pop-up or conference, or donate.",
    url: `${siteUrl}/buildingtogether`,
    siteName: "DEVSA",
    images: [
      {
        url: `${siteUrl}/api/og/buildingtogether`,
        width: 1200,
        height: 630,
        alt: "Make the rooms easier to run: DEVSA's groups, partners and the ways in",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Building Together: Groups, Partners and Sponsors | DEVSA",
    description: "San Antonio's tech groups and student orgs in one directory, and the ways in: partner with DEVSA, sponsor a pop-up or conference, or donate.",
    images: [`${siteUrl}/api/og/buildingtogether`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

/**
 * Read here rather than in LogoShowcase, which used to fetch both lists in an
 * effect. That kept the wall live but meant this page — the ecosystem
 * directory — server-rendered none of the links to the detail pages it exists
 * to send people to. Reading them in the page keeps the data exactly as live,
 * since nothing is cached between requests, and puts every href in the HTML.
 */
export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string | string[]; path?: string; way?: string }>
}) {
  // A campaign page links here with ?campaign=<key> so the gift is designated.
  const params = await searchParams
  const campaign = toCampaignKey(params.campaign)
  // ?path= and ?way= open the Get Involved form with a choice made — from
  // the footer, PartnerCta, or the old /get-involved URL that redirects here.
  const giPath: GetInvolvedPath = params.path === "general" ? "general" : "partner"
  const giWay = PARTNER_WAY_KEYS.includes(params.way ?? "") ? (params.way as string) : ""

  const [communities, partners, profiles] = await Promise.all([
    listCommunities(),
    listPartners(),
    listCommunityProfiles(),
  ])

  /* Communities first, matching the order the wall rendered in before. A
     record with no logo is dropped rather than rendered as a gap. */
  const logos: LogoItem[] = [
    ...communities
      .filter((c) => c.logo)
      .map((c) => ({
        id: c.id,
        name: c.name,
        logo: c.logo!,
        type: "community" as const,
      })),
    ...partners
      .filter((p) => p.logo)
      .map((p) => ({
        id: p.id,
        name: p.name,
        logo: p.logo,
        type: "partner" as const,
      })),
  ]

  // The directory's groups by topic: the wall filters on these, and the hero links straight to one.
  const topics = topicFilters(profiles)

  const siteUrlValue = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Building Together: Groups, Partners and Sponsors",
            description: "San Antonio's tech groups and student orgs in one directory, and the ways in: partner with DEVSA, sponsor a pop-up or conference, or donate.",
            url: `${siteUrlValue}/buildingtogether`,
            isPartOf: {
              "@type": "WebSite",
              name: "DEVSA",
              url: siteUrlValue,
            },
            about: {
              "@type": "Thing",
              name: "Technology Communities in San Antonio",
            },
            provider: {
              "@type": "Organization",
              name: "DEVSA",
              url: siteUrlValue,
            },
          }),
        }}
      />
      <main className="min-h-screen bg-black">
      {/* #get-involved and #donate render after the browser has looked for
          them; see the component. */}
      <ScrollToHash />
      <GroupsHero communityCount={communities.length} />
      <LogoShowcase logos={logos} topics={topics} />
      {/* Between the gap and the ask: the hero states the problem, the
          partner ask comes next, and the mechanism (and one instance of it
          having worked) belongs between them. StayConnected moved to the
          homepage in November 2026, where following DEVSA is the overview's
          job; this page is the depth on the directory, partners and giving. */}
      <HowWeHelp />
      {/* The roundtable's first audience, which this page had left out (November 2026). */}
      <StudentLeaders orgs={communities.filter((c) => c.kind === "student" && c.logo).map((c) => ({ id: c.id, name: c.name, logo: c.logo! }))} />
      <PartnerCta communityCount={communities.length} />
      {/* The in-kind partners, under Work With Us' form (Jesse, November 2026); PartnerWays picks its listed few. */}
      <PartnerWays initialPath={giPath} initialWay={giWay} partners={logos.filter((l) => l.type === "partner")} />
      {/* MeetTheTeam moved to /about.

          It sat between the partner ask and the donation ask on a page arguing
          what DEVSA does for the groups, which made "who runs this" a
          digression inside somebody else's pitch. On /about it is the answer to
          the question the page exists for, and the flow here runs straight from
          the partner ask to the donation ask, which is the order a reader is
          already in. */}
      <DonationCta campaign={campaign} />
      {/* The page ends on the donation ask. The close strip that followed it ("No sales funnel. No false
          promises.") moved into the hero's paragraph in November 2026. */}
      </main>
    </>
  )
}
