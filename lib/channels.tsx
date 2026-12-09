import type { ComponentType, SVGProps } from "react"
import { track } from "@vercel/analytics"
import { GoogleCalendarIcon, AppleCalendarIcon, OutlookIcon } from "@/components/icons/calendar-icons"
import { DiscordIcon, GitHubIcon, InstagramIcon, LinkedInIcon, TwitterIcon, YouTubeIcon } from "@/components/icons/social-icons"
import { calendarSubscribeLinks, newSubscribeCode } from "@/lib/calendar-subscribe"

/**
 * DEVSA's channels, in one place (November 2026): Stay Connected on the homepage and /follow both read this, so a
 * channel added here shows on both. The order is the order DEVSA TV's first episode lists them.
 *
 * "One channel" is DEVSA's positioning (lib/brand-voice.ts): these are its parts, for whoever is already on one of
 * them. Following DEVSA on any one is following every group, since DEVSA carries all of them.
 */

const SITE = "https://www.devsa.community"

type Icon = ComponentType<SVGProps<SVGSVGElement>>

export const SOCIAL_CHANNELS: { name: string; handle: string; href: string; Icon: Icon; note?: string }[] = [
  { name: "Discord", handle: "devsa.community/discord", href: "/discord", Icon: DiscordIcon, note: "Where the community talks every day" },
  { name: "Instagram", handle: "@devsatx", href: "https://instagram.com/devsatx", Icon: InstagramIcon, note: "Announcements and photos, also on Facebook" },
  { name: "LinkedIn", handle: "/company/devsa", href: "https://linkedin.com/company/devsa", Icon: LinkedInIcon, note: "News and announcements" },
  { name: "X", handle: "@devsatx", href: "https://x.com/devsatx", Icon: TwitterIcon, note: "What's on, as it happens" },
  { name: "YouTube", handle: "@devsatx", href: "https://www.youtube.com/@devsatx", Icon: YouTubeIcon, note: "Every DEVSA FM edition and DEVSA TV episode" },
]

export const GITHUB = { name: "GitHub", handle: "devsanantonio", href: "https://github.com/devsanantonio", Icon: GitHubIcon as Icon }

// The same live feed the /events subscribe dialog uses: subscribed, a reader's own calendar app picks up new events
// without them coming back.
const ICAL_URL = `${SITE}/api/events/calendar`
const WEBCAL_URL = ICAL_URL.replace(/^https?:\/\//, "webcal://")

export const SUBSCRIBE = [
  { label: "Google", key: "google", Icon: GoogleCalendarIcon, href: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(WEBCAL_URL)}` },
  { label: "Apple", key: "webcal", Icon: AppleCalendarIcon, href: WEBCAL_URL },
  {
    label: "Outlook",
    key: "outlook",
    Icon: OutlookIcon,
    href: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(ICAL_URL)}&name=${encodeURIComponent("DEVSA Community Events")}`,
  },
] as const

/**
 * Swap in a coded feed address at the moment of the click, so the subscription can be counted
 * (lib/calendar-subscribe.ts). The rendered href stays the plain address: a random code in server-rendered markup
 * would differ between the server and the browser. Changing href in onClick lands before the browser follows it.
 */
export function codeTheLink(e: React.MouseEvent<HTMLAnchorElement>, key: (typeof SUBSCRIBE)[number]["key"], from: string) {
  const links = calendarSubscribeLinks(SITE, newSubscribeCode())
  e.currentTarget.href = links[key]
  track("calendar_subscribe", { app: key === "webcal" ? "apple" : key, from })
}
