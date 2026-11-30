/**
 * The DEVSA Discord's member count, from its public invite (November 2026), shared by /about and /sponsor so the
 * two can't disagree. The roundtable deck reads the same endpoint in the browser.
 *
 * Cached for an hour: the count moves slowly, and Discord rate-limits the invite endpoint. If Discord doesn't
 * answer within 2.5 seconds, it returns `fallback`, the last count written down by hand, so the page never shows
 * an error or a zero. Update the fallback now and then; it was 902 on 2026-11-30.
 */
export const DISCORD_INVITE = "cvHHzThrEw"

export async function discordMembers(fallback = 902): Promise<number> {
  try {
    const r = await fetch(`https://discord.com/api/v10/invites/${DISCORD_INVITE}?with_counts=true`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    })
    const n = (await r.json()).approximate_member_count
    if (Number.isFinite(n) && n > 0) return n
  } catch {}
  return fallback
}
