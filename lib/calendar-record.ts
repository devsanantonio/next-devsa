import { getDb, COLLECTIONS } from '@/lib/firebase-admin';
import { publishedEventDocs } from '@/lib/public-data';
import { isListed } from '@/lib/event-visibility';
import { dreamtechSession } from '@/data/dreamtech/schedule-2027';

/**
 * The community calendar's record since 2024, for the About page's timeline.
 *
 * Before devsa.community the calendar ran on Luma (luma.com/devSA), read from
 * Luma's public feed on 2026-11-10: 214 events in 2024, 204 in 2025, and 8 in
 * early 2026 that never moved to devsa.community (7 more did, and count once,
 * here). DEVSA's first own event was Coffee & Collaboration, April 17, 2024.
 * The raw list is in ~/Downloads/devsa-records, outside the repo.
 *
 * Everything since is read live, so the total moves with the calendar. It is
 * shown as a floor to the hundred ("600+"): matching moved events by title
 * could miss a renamed one, and a floor stays true either way.
 */
const LUMA_EVENTS = 214 + 204 + 8;

/**
 * DEVSA's own events (the ones it organized, not listed), for the sponsor packet.
 *
 * The packet's Nov 10 figure was 39. Firestore held 11 of them then (marked "Official DEVSA event", all from
 * SA Startup + Tech Week on), so 28 ran on Luma before devsa.community and are fixed. Everything since is
 * read live, so the count moves when the admin adds one. No official event on Firestore predates
 * September 2026, so none of the Luma 28 is counted twice.
 *
 * DreamTech's sessions (January 2027) are left out: about 50 talks in one program would double the figure sponsors read.
 */
const LUMA_OWN_EVENTS = 28;

export async function ownEventCount(): Promise<number | null> {
  try {
    const snap = await getDb()
      .collection(COLLECTIONS.EVENTS)
      .where('isOfficial', '==', true)
      .select('unlisted', 'status', 'externalRsvpUrl')
      .get();
    return LUMA_OWN_EVENTS + snap.docs.map((d) => d.data()).filter((e) => isListed(e) && e.status === 'published' && !dreamtechSession(e.externalRsvpUrl)).length;
  } catch (err) {
    console.error('own event count:', err);
    return null;
  }
}

type Counted = { date?: unknown; unlisted?: unknown };

/**
 * The record from devsa.community's own published events: how many were in 2026, and the running total since 2024.
 *
 * Every year from 2026 on counts, up to `now`. It used to count only the current year, so at midnight on January 1, 2027
 * all of 2026 fell out: the total dropped from "600+" to "400+", and the sponsor page gave 2027's events as 2026's.
 * Events still to come aren't counted, so "since 2024" says only what has happened.
 */
export function countRecord(events: Counted[], now = new Date()): { in2026: number; since2024: string } {
  const listed = events.filter((e) => isListed(e));
  const time = (e: Counted) => new Date(String(e.date ?? '')).getTime();
  // San Antonio's new years (Central time)
  const from = Date.parse('2026-01-01T00:00:00-06:00');
  const to = Date.parse('2027-01-01T00:00:00-06:00');
  const past = listed.map(time).filter((t) => t >= from && t <= now.getTime());
  const total = LUMA_EVENTS + past.length;
  return { in2026: past.filter((t) => t < to).length, since2024: `${(Math.floor(total / 100) * 100).toLocaleString('en-US')}+` };
}

/** Reads the shared, cached events (lib/public-data.ts), so it costs no query of its own. */
export async function calendarRecord(now = new Date()): Promise<{ in2026: number; since2024: string } | null> {
  try {
    return countRecord((await publishedEventDocs()).map((d) => d.data), now);
  } catch (err) {
    console.error('calendar record:', err);
    return null;
  }
}
