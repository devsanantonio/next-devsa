import type { Metadata } from "next"
import { BrandingKitPage } from "@/components/branding/branding-kit-page"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.devsa.community"

const SHARE_TITLE = "DEVSA Branding Kit — Logos, Colors and Conference Wordmarks"
const DESCRIPTION =
  "The DEVSA logo and how to use it, brand colors, type and voice, plus downloadable marks for DEVSA's conferences and for localhost:210, DEVSA TV and DEVSA FM. For press, partners and community use."

/*
 * This had a title and a description and nothing else, so it inherited the
 * root layout's canonical ("/") and the homepage's share card: search engines
 * read it as a copy of the homepage, and a link to it unfurled as the calendar.
 */
export const metadata: Metadata = {
  // What search shows (January 2027): "DEVSA logo" first, since that is what a partner or a reporter types. Absolute, so the
  // layout's template doesn't add DEVSA a second time. The description fits what Google shows; shares keep the full one.
  title: { absolute: "DEVSA Logo and Brand Kit: Downloads, Colors and Voice" },
  description:
    "Download the DEVSA logo in SVG or PNG, with how to use it, brand colors, type, voice and the conference wordmarks. For press, partners and community use.",
  keywords: ["DEVSA logo", "DEVSA brand kit", "DEVSA logo SVG", "DEVSA logo PNG", "DEVSA press kit", "DEVSA brand guidelines", "DEVSA colors", "PySanAntonio logo", "Access Granted logo", "DEVSA"],
  alternates: { canonical: "/branding" },
  openGraph: {
    title: SHARE_TITLE,
    description: DESCRIPTION,
    url: `${siteUrl}/branding`,
    siteName: "DEVSA",
    type: "website",
    images: [
      {
        url: `${siteUrl}/api/og/branding`,
        width: 1200,
        height: 630,
        alt: "Get the logo. Get it right. The DEVSA branding kit: logos, colors, type and voice",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: DESCRIPTION,
    images: [`${siteUrl}/api/og/branding`],
    creator: "@devsatx",
    site: "@devsatx",
  },
}

/**
 * The two logos' files as plain links: on the page they are buttons, so an assistant asked for the DEVSA logo read the
 * rules and no address. Browsers never show it. One string, for the reason in app/page.tsx.
 */
const ASSETS = "https://devsa-assets.s3.us-east-2.amazonaws.com"
const LOGO_FILES = `<section><h2>DEVSA logo files</h2><ul>${[
  ["DEVSA logo, SVG", `${siteUrl}/branding/devsa-logo.svg`],
  ["DEVSA logo, PNG", `${ASSETS}/devsa-logo.png`],
  ["DEVSA alt logo, SVG", `${siteUrl}/branding/devsa-alt-logo.svg`],
  ["DEVSA alt logo, PNG", `${ASSETS}/devsa-altlogo.png`],
  ["DEVSA's voice and word choices, Markdown", `${siteUrl}/branding/voice.md`],
]
  .map(([label, href]) => `<li><a href="${href}">${label}</a></li>`)
  .join("")}</ul></section>`

export default function BrandingPage() {
  return (
    <>
      <BrandingKitPage />
      <noscript dangerouslySetInnerHTML={{ __html: LOGO_FILES }} />
    </>
  )
}
