import { getCfsPhase } from "@/data/pysa/2026"
import { getAgCfsPhase } from "@/data/access-granted/2026"

/**
 * DEVSA's conferences' calls for speakers, listed on /give-a-talk only on the days they are open. Each owns its own form
 * and closing date; add one here when its call opens. Read by the page's list and by its plain-text one.
 */
export const CONFERENCE_CALLS = [
  { name: "PySanAntonio", href: "/events/pysanantonio", isOpen: () => getCfsPhase() === "open" },
  { name: "Access Granted", href: "/events/access-granted", isOpen: () => getAgCfsPhase() === "open" },
]
