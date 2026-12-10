import { cache } from "react"
import { sponsorDocs } from "@/lib/public-data"
import {
  bySponsorLevel,
  isActiveSponsor,
  isFoundingSponsor,
  isSponsorLevel,
  todayInSanAntonio,
  type SponsorRecord,
} from "@/lib/sponsor-levels"

/**
 * Paid sponsors, read from Firestore through the shared cache, which every sponsor write clears (lib/public-data.ts),
 * so a sponsor added in the admin shows on the site at once. Server-side only; client components fetch /api/sponsors.
 *
 * Returns an empty list if Firestore can't be reached, never a stale copy: a credit that disappears is an honest
 * failure, a credit for a company that has stopped paying is not.
 */
export const listSponsors = cache(async (): Promise<SponsorRecord[]> => {
  try {
    return (await sponsorDocs())
      .map(({ id, data: d }) => ({
        id,
        name: String(d.name ?? ""),
        logo: String(d.logo ?? ""),
        website: (d.website as string | null) ?? null,
        level: d.level as SponsorRecord["level"],
        startDate: String(d.startDate ?? ""),
        endDate: String(d.endDate ?? ""),
        eventId: (d.eventId as string | null) ?? null,
        createdAt: (d.createdAt as string | undefined) ?? undefined,
        updatedAt: (d.updatedAt as string | undefined) ?? undefined,
      }))
      .filter((s) => s.name && isSponsorLevel(s.level))
      .sort(bySponsorLevel)
  } catch (error) {
    console.error("Sponsors fetch failed:", error)
    return []
  }
})

/** Paying today, in thank-you-screen order. */
export async function activeSponsors(today = todayInSanAntonio()): Promise<SponsorRecord[]> {
  return (await listSponsors()).filter((s) => isActiveSponsor(s, today))
}

/** Every founding sponsor, paying or not: the list they're on "for good". */
export async function foundingSponsors(): Promise<SponsorRecord[]> {
  return (await listSponsors()).filter(isFoundingSponsor)
}
