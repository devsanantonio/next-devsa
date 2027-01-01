import type React from "react"
import type { Metadata } from "next"

/**
 * The admin's metadata, here because page.tsx is a client component and can't export any. It inherited the site's title and
 * "index, follow" until January 2027. robots.txt closes /admin/ but leaves /admin itself readable on purpose: a crawler that
 * can't fetch the page can't see its noindex.
 */
export const metadata: Metadata = {
  title: "Organizer Sign In",
  description: "The DEVSA admin, for approved organizers.",
  keywords: null,
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
