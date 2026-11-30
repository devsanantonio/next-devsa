"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { TerminalDrawer } from "./terminal-drawer"
import { LogoContextMenu } from "./logo-context-menu"

export function Navbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      <nav className="w-full fixed top-0 left-0 right-0 z-30 bg-black/90 backdrop-blur-md border-b border-black/10">
        {/* .page-shell — the same shell every page section and the footer use,
            so the logo's left edge always agrees with the content below it. The
            nav used to be full-bleed, which meant that above 1536px the logo
            stayed pinned to the gutter while page content pulled inward. */}
        <div className="page-shell">
          <div className="flex justify-between items-center">
            <div className="shrink-0">
              <LogoContextMenu>
                <Link
                  href="/"
                  className="block cursor-pointer rounded-lg focus:outline-none focus:ring-2 focus:ring-white/20"
                  aria-label="Go to home page"
                >
                  {/* The monochrome alternate, and only that. The two marks
                      used to cross-fade here — alt at rest, the color original
                      on hover — which spent the color logo on a state most
                      visitors never see. The two now split by position instead
                      of by hover: alt at the top of the page, original in the
                      footer.

                      Local vector rather than the S3 PNG this used to load. It
                      is the same artwork, it is already checked in for the
                      branding kit and the logo context menu, and the navbar is
                      on every page — no reason for it to depend on a bucket. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/branding/devsa-alt-logo.svg"
                    alt="DEVSA - San Antonio Developer Community"
                    width={736}
                    height={552}
                    className="block h-10 w-10 object-contain md:h-12 md:w-12"
                  />
                </Link>
              </LogoContextMenu>
            </div>

            <div className="flex-1 min-w-0 relative flex items-center justify-end gap-0.5 lg:gap-1">
              {/* Desktop Nav Links — hidden on mobile */}
              <div className="hidden lg:flex items-center gap-0.5">
                {/* The calendar first: priority 1 (November 2026). Organizers have a way in from the bar now, since
                    groups posting is what fills the calendar. Links at 75% white, the current page in full white:
                    at 50% the site's two main destinations were nearly the quietest text on it. */}
                {[
                  { href: "/events", label: "Community Calendar" },
                  { href: "/buildingtogether", label: "Building Together" },
                  { href: "/organizers", label: "For Organizers" },
                ].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className={`px-3 py-1.5 rounded-lg text-[13px] leading-tight font-normal tracking-wide transition-colors ${
                      pathname === l.href ? "text-white bg-white/10" : "text-white/75 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
                {/* Donate, where Shop was.

                    Shop was the only commercial item in a 501(c)(3)'s
                    navigation, sitting beside the two pages the site is
                    actually about — and it outranked the donation ask, which
                    had no navigation presence at all. The nav is now the two
                    pages plus the ask. (The shop itself was removed on
                    2026-10-12.)

                    A button rather than a link, because it is not a
                    destination in the sense the other two are: those say "go
                    here", this says "do this". Filled white so it reads as the
                    one action in the bar without needing the brand pink, which
                    on a black bar at 13px would vibrate.

                    Points at the anchor rather than the page, so it lands on
                    the donation form instead of the top of /buildingtogether
                    with the ask three screens down. */}
                <Link
                  href="/buildingtogether#donate"
                  className="ml-1.5 rounded-lg bg-white px-3.5 py-1.5 text-[13px] font-semibold leading-tight tracking-wide text-gray-900 transition-colors hover:bg-gray-100"
                >
                  Donate
                </Link>
              </div>

              {/* The phone menu button, said plainly (November 2026): a two-line icon and the word. It was three
                  coloured dots, which read as a Mac window's controls, not a menu. 44px tall to tap. */}
              <button
                onClick={() => setIsDrawerOpen(!isDrawerOpen)}
                className="lg:hidden flex h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                aria-label="Open menu"
                aria-expanded={isDrawerOpen}
              >
                <span aria-hidden className="flex w-5 flex-col gap-1.5">
                  <span className="h-0.5 w-full rounded-full bg-white" />
                  <span className="h-0.5 w-full rounded-full bg-white" />
                </span>
                Menu
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Drawer rendered outside <nav> so backdrop-filter on the nav
          doesn't constrain its fixed positioning. */}
      <TerminalDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        pathname={pathname}
      />
    </>
  )
}
