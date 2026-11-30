"use client"

import { motion, AnimatePresence } from "motion/react"
import Link from "next/link"
import { useEffect } from "react"
import { ArrowRight, X } from "lucide-react"
import { SOCIAL_CHANNELS } from "@/lib/channels"

interface TerminalDrawerProps {
  isOpen: boolean
  onClose: () => void
  pathname?: string
}

/**
 * The phone menu (rebuilt November 2026), in step with the footer: the four destinations large, Donate as the
 * same white button the desktop bar uses, the five channel icons (from lib/channels.tsx, no Facebook) with
 * "Every channel" for the rest, and DEVSA's line. It was two links, a pink "Support DEVSA" button, an eyebrow over
 * six icons, a terminal prompt with the old tagline, and a screen of empty black. The file keeps its name.
 */
const LINKS = [
  { href: "/events", label: "Community Calendar" },
  { href: "/buildingtogether", label: "Building Together" },
  { href: "/organizers", label: "For Organizers" },
  { href: "/about", label: "About" },
]

export function TerminalDrawer({ isOpen, onClose, pathname = "" }: TerminalDrawerProps) {
  // Body scroll lock + Escape key while the drawer is open
  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", onKey)
    }
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />

          <motion.div
            key="drawer-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 40 }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-[85vw] flex-col border-l border-white/10 bg-neutral-950 shadow-2xl sm:w-80 md:w-96 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <div className="flex items-center justify-end px-4 py-3">
              <button
                onClick={onClose}
                className="flex h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-white transition-colors hover:bg-white/5"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
                Close
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-6">
              <ul className="border-t border-white/10">
                {LINKS.map((l) => {
                  const active = pathname === l.href
                  return (
                    <li key={l.href} className="border-b border-white/10">
                      <Link
                        href={l.href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={`block py-4 text-2xl font-semibold tracking-[-0.02em] transition-colors ${active ? "text-white" : "text-white/75 hover:text-white"}`}
                      >
                        {l.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>

              <Link
                href="/buildingtogether#donate"
                onClick={onClose}
                className="mt-6 flex w-full items-center justify-center rounded-lg bg-white px-5 py-3.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100"
              >
                Donate
              </Link>

              <ul className="mt-8 flex flex-wrap gap-2">
                {SOCIAL_CHANNELS.map(({ Icon, ...c }) => (
                  <li key={c.name}>
                    <a
                      href={c.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`DEVSA on ${c.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-white/80 transition-colors hover:border-white/30 hover:text-white"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  </li>
                ))}
              </ul>
              <Link
                href="/follow"
                onClick={onClose}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#ef426f] transition-colors hover:text-[#fbbf24]"
              >
                Every channel
                <ArrowRight className="h-4 w-4" />
              </Link>
            </nav>

            <p className="px-6 py-6 text-sm leading-relaxed text-white/60">
              A 501(c)(3) nonprofit for San Antonio&apos;s learners and builders.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
