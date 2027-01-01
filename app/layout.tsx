import type React from "react"
import type { Metadata } from "next"
import { Oswald, Space_Grotesk } from "next/font/google"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { GeistSerif } from "geist/font/serif/variable" // the plain variable face only, not the heart/square/triangle sets
import {
  GeistPixelSquare,
  GeistPixelGrid,
  GeistPixelCircle,
  GeistPixelTriangle,
  GeistPixelLine,
} from "geist/font/pixel"
import "./globals.css"
import { SiteAnalytics } from "@/components/site-analytics"
import { Suspense } from "react"
import { LayoutChrome } from "@/components/layout-chrome"
import { listCommunities } from "@/lib/communities"
import { jsonLdScript } from "@/lib/json-ld"

/**
 * Oswald — the display face the Startup + Tech Week activations are set in.
 *
 * Added so the brands ported from sasw-geekdom/next-sasw look like themselves.
 * Access Granted's wordmark is specified as Oswald bold uppercase; without the
 * face it fell back to Geist Sans black, which is a different letterform at a
 * similar weight and reads as "nearly right".
 *
 * Deliberately NOT applied to bare h1/h2/h3 the way next-sasw applies it.
 * There it is the site's display face; here the site's headings are Geist Sans
 * black by design, on every page. This is an opt-in utility for the two
 * surfaces whose brand asks for it.
 */
const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
})

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

/**
 * One description, used by <meta>, Open Graph, Twitter and the Organization
 * JSON-LD. It was four separate string literals until the coworking space
 * closed and every one of them went on advertising it, along with a job board
 * that had been deleted months earlier. A single const is the only thing that
 * makes the next correction a one-line change.
 */
/**
 * One description, used by the metadata, the OpenGraph card, Twitter and the
 * Organization JSON-LD.
 *
 * It used to open on "DEVSA bridges the gap between passionate builders, local
 * partners, and the growing tech ecosystem" — true, and indistinguishable from
 * any other community organization's description. It named no technology, so a
 * search for "python meetup san antonio" or "san antonio AI group" had nothing
 * to match on, even though DEVSA lists groups for both.
 *
 * January 2027: it names DEVSA and says what it does before the topics. The version before was a list of keywords that
 * never said whose calendar it was. "Meetups" stays in the title, because people search for it.
 *
 * The topics stay, and the whole thing fits. 154 characters against a ~155
 * ceiling before Google truncates — an earlier draft ended on "If it's
 * happening here, it's here", which pushed it to 185 and would have cut the
 * group names, which are the half worth having. That claim lives on the page
 * instead, in the hero and the closing section.
 */
const SITE_DESCRIPTION =
  "DEVSA puts San Antonio's tech groups on one calendar: events, workshops and conferences in Python, AI, Linux, .NET, security, data, game dev, UX and more."

/**
 * What a shared link says (November 2026). Search keeps the keyword title and description above, which name what
 * people type; a link pasted into Discord or LinkedIn is read by a person who already has it, so it carries the
 * homepage's own story instead: its hero line and the why, as the share card (/api/og/home) sets them.
 */
const SHARE_TITLE = "DEVSA — Where San Antonio Builds"
const SHARE_DESCRIPTION =
  "San Antonio never lacked builders. It lacked anything connecting them. DEVSA is that connection: every tech group's meetups, workshops and conferences on one channel."

export const metadata: Metadata = {
  title: {
    /* Names the thing a reader is searching for rather than describing the
       organization. "Your Direct Connection to the Tech Community" said
       nothing a search engine or a human could match against. */
    default: "DEVSA — San Antonio Tech Meetups, Workshops and Conferences",
    template: "%s | DEVSA",
  },
  description: SITE_DESCRIPTION,
  /*
   * Verticals first.
   *
   * This list had twenty entries and named no technology — "programming
   * community", "coding community", "tech networking". Generic enough that it
   * could belong to any city's tech org, and matching nothing a person
   * actually types. Somebody looking for a group searches "python meetup san
   * antonio", not "developer community".
   *
   * Each term below is backed by a live group in the admin; the mapping is in
   * components/audience-lanes.tsx. Worth saying that `keywords` carries little
   * weight with Google now — the title, the description and the on-page copy
   * do the work, and all three name these too. This is for the crawlers and
   * engines that still read it, and costs nothing.
   */
  keywords: [
    "Python meetup San Antonio",
    "Linux user group San Antonio",
    "AI meetup San Antonio",
    "AI agents San Antonio",
    "creative technologists San Antonio",
    "cybersecurity meetup San Antonio",
    "game development San Antonio",
    "UX community San Antonio",
    "data engineering San Antonio",
    "AWS user group San Antonio",
    "Google Developer Group San Antonio",
    ".NET user group San Antonio",
    "Linux San Antonio",
    "Python San Antonio",
    "Ruby San Antonio",
    "JavaScript San Antonio",
    "AI San Antonio",
    "LLM San Antonio",
    "AI agents meetup San Antonio",
    "San Antonio open data",
    "San Antonio tech Discord",
    "San Antonio tech YouTube",
    "DEVSA TV",
    "DEVSA FM",
    "San Antonio tech community",
    "DEVSA",
    "tech events San Antonio",
    "tech meetups SA",
    "developers San Antonio",
    "SA tech scene",
    "Alamo City tech",
    // For the readers who are not looking for a meetup: funders, partners,
    // parents, students and the public sector. Each names something DEVSA
    // really does; see /about and /buildingtogether, which carry them in copy.
    "tech nonprofit San Antonio",
    "community infrastructure San Antonio",
    "San Antonio tech talent",
    "San Antonio tech workforce",
    "cybersecurity pathway San Antonio",
    "student tech groups San Antonio",
    "UTSA tech student groups",
    "partner with San Antonio developers",
  ],
  authors: [{ name: "DEVSA Community" }],
  creator: "DEVSA",
  publisher: "DEVSA",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(siteUrl),
  /* No canonical here. A canonical set in the root layout is inherited by
     every page that doesn't set its own, and this one said "/": every event
     page, every group and partner page, and /branding told search engines
     they were the homepage, so none of them could be indexed in their own
     right. Each page names its own canonical instead; the homepage, which is
     a client component and can't export metadata, needs none, because a page
     with no canonical is taken as canonical at its own address. */
  openGraph: {
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    url: siteUrl,
    siteName: "DEVSA",
    images: [
      {
        url: `${siteUrl}/api/og/home`,
        width: 1200,
        height: 630,
        alt: "Where San Antonio builds: DEVSA, the connection between the city's tech groups",
        type: "image/png",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    images: [`${siteUrl}/api/og/home`],
    creator: "@devsatx",
    site: "@devsatx",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
  category: "technology",
}

/**
 * `async`, so the footer's community list can be read on the server and land in
 * the HTML rather than appearing after hydration — see LayoutChrome for why
 * that matters for this particular list.
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const communities = await listCommunities()

  return (
    <html lang="en">
      <head>
        <link rel="author" href="https://www.devsa.community" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "DEVSA",
              alternateName: "DEV San Antonio",
              // Assistants have taken the name for the City's DSD (January 2027).
              disambiguatingDescription: "A nonprofit for San Antonio's tech groups. Not the City of San Antonio's Development Services Department (DSD).",
              // The organization, described as /about describes it. The page
              // description above stays builder-first; this is what a
              // search engine or an assistant files DEVSA under.
              description:
                "DEVSA is community infrastructure for San Antonio's learners and builders: one channel for what's on, who's who and the rooms where they find each other, from the shared calendar and public directory to DEVSA TV and four conferences a year.",
              url: "https://www.devsa.community",
              logo: "https://devsa-assets.s3.us-east-2.amazonaws.com/devsa-logo.svg",
              // Incorporated March 2024 (it started as a Discord server in
              // September 2023). This said "2020", which was never true.
              foundingDate: "2024-03",
              nonprofitStatus: "https://schema.org/Nonprofit501c3",
              taxID: "99-2066455",
              areaServed: {
                "@type": "City",
                name: "San Antonio",
                addressRegion: "TX",
                addressCountry: "US",
              },
              // What the groups and DEVSA's own programs cover, so a search for "linux" or "python" in
              // San Antonio can land here. DEVSA calls itself community infrastructure, not civic tech.
              knowsAbout: [
                "Tech community organizing",
                "Software development",
                "Linux and open source",
                "Python",
                ".NET",
                "Ruby",
                "JavaScript",
                "Artificial intelligence",
                "AI agents",
                "Large language models",
                "Open data",
                "Cybersecurity education",
                "Cloud computing",
                "Data engineering",
                "Game development",
                "UX design",
                "Tech workforce development",
              ],
              // Every group in the directory, each with its own page: the "member" link is what ties a
              // search for the group to DEVSA and the city.
              member: communities.map((c) => ({
                "@type": "Organization",
                name: c.name,
                url: `https://www.devsa.community/buildingtogether/${c.id}`,
              })),
              sameAs: [
                "https://twitter.com/devsatx",
                "https://linkedin.com/company/devsa",
                "https://instagram.com/devsatx",
                "https://www.youtube.com/@devsatx",
                "https://github.com/devsanantonio",
                "https://discord.gg/cvHHzThrEw",
                "https://www.facebook.com/p/DEVSA-61558461121201/",
              ],
              // City-level, not a street address: DEVSA has no office (the coworking room closed in 2026), and
              // its mailing address is the board's to publish (December 2026).
              address: {
                "@type": "PostalAddress",
                addressLocality: "San Antonio",
                addressRegion: "TX",
                addressCountry: "US",
              },
              email: "jesse@devsanantonio.com",
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "Community Support",
                email: "jesse@devsanantonio.com",
                url: "https://www.devsa.community/contact",
                areaServed: "San Antonio, TX",
                availableLanguage: "English",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "DEVSA",
              alternateName: "DEV San Antonio",
              url: "https://www.devsa.community",
              /* The same sentence the rest of the site uses, rather than a
                 third description with a hand-counted group total in it. */
              description: SITE_DESCRIPTION,
              potentialAction: {
                "@type": "SearchAction",
                target: "https://www.devsa.community/events?q={search_term_string}",
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      </head>
      <body className={`${GeistSans.variable} ${GeistMono.variable} ${GeistSerif.variable} ${GeistPixelSquare.variable} ${GeistPixelGrid.variable} ${GeistPixelCircle.variable} ${GeistPixelTriangle.variable} ${GeistPixelLine.variable} ${spaceGrotesk.variable} ${oswald.variable} antialiased`}>
        <Suspense fallback={<div>Loading...</div>}>
          <LayoutChrome>{children}</LayoutChrome>
          <SiteAnalytics />
        </Suspense>
      </body>
    </html>
  )
}
