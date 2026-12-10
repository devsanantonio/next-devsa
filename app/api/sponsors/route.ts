import { NextRequest, NextResponse } from 'next/server';
import { verifiedEmail } from '@/lib/admin-auth';
import { logActivity, diffFields } from '@/lib/activity-log';
import { getDb, COLLECTIONS, type ApprovedAdmin } from '@/lib/firebase-admin';
import { isAdminRole } from '@/lib/admin-roles';
import { sanitizeInput } from '@/lib/sanitize';
import { listSponsors } from '@/lib/sponsors';
import {
  DATE_RE,
  LEVEL_LIMITS,
  SPONSOR_ID_RE,
  isActiveSponsor,
  isEventLevel,
  isFoundingSponsor,
  todayInSanAntonio,
  isSponsorLevel,
  overlaps,
  sponsorLevel,
  type SponsorRecord,
} from '@/lib/sponsor-levels';

/**
 * Paid sponsors (lib/sponsor-levels.ts). GET is public but filtered (see GET), and cached until a write clears it; POST, PUT and DELETE are
 * admin only, logged, and clear the cache through logActivity, so the site shows a change at once.
 *
 * Everything stored here becomes public once a sponsorship starts: a company's name, logo, website, level and dates.
 * Contacts, amounts and invoices do not belong in this collection.
 */

async function requireAdmin(db: FirebaseFirestore.Firestore, email: string) {
  const q = await db.collection(COLLECTIONS.APPROVED_ADMINS).where('email', '==', email.toLowerCase()).limit(1).get();
  if (q.empty || !isAdminRole((q.docs[0].data() as ApprovedAdmin).role)) {
    return 'Unauthorized - only admins can manage sponsors';
  }
  return null;
}

const isUrl = (v: unknown) => {
  if (typeof v !== 'string') return false;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
};

/** Checks a complete record. Returns an error a person can act on, or null. */
function invalid(s: SponsorRecord): string | null {
  if (!SPONSOR_ID_RE.test(s.id)) return 'The ID must be lowercase letters, numbers and hyphens';
  if (!s.name) return 'A name is required';
  if (!isUrl(s.logo)) return 'A logo is required: upload one or paste its address';
  if (s.website && !isUrl(s.website)) return 'The website must be a full address, starting with https://';
  if (!isSponsorLevel(s.level)) return 'Choose a level';
  if (!DATE_RE.test(s.startDate) || !DATE_RE.test(s.endDate)) return 'Start and end dates are required';
  if (s.startDate > s.endDate) return 'The end date comes before the start date';
  if (s.eventId && !isEventLevel(s.level)) return 'Only conference, build night and speaker spotlight sponsors present an event';
  return null;
}

/**
 * The limits the sponsor page promises: one calendar sponsor at a time, at most six founding sponsors, and one
 * presenting sponsor per event. Checked against every other record whose dates overlap.
 */
async function overLimit(s: SponsorRecord): Promise<string | null> {
  const others = (await listSponsors()).filter((o) => o.id !== s.id);
  const limit = LEVEL_LIMITS[s.level];
  if (limit) {
    const sharing = others.filter((o) => o.level === s.level && overlaps(o, s));
    if (sharing.length >= limit) {
      return limit === 1
        ? `${sharing[0].name} is already the ${sponsorLevel(s.level).label.toLowerCase()} for those dates`
        : `${limit} ${sponsorLevel(s.level).label.toLowerCase()}s already cover those dates`;
    }
  }
  if (s.eventId) {
    const taken = others.find((o) => o.eventId === s.eventId && o.level === s.level);
    if (taken) return `${taken.name} already presents that event`;
  }
  return null;
}

/** The fields a request may set, cleaned. Absent fields stay undefined so PUT can leave them alone. */
function fieldsFrom(body: Record<string, unknown>) {
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : undefined);
  return {
    name: str(body.name) !== undefined ? sanitizeInput(str(body.name)!.slice(0, 120)) : undefined,
    logo: str(body.logo),
    website: body.website === undefined ? undefined : str(body.website) || null,
    level: body.level as SponsorRecord['level'] | undefined,
    startDate: str(body.startDate),
    endDate: str(body.endDate),
    eventId: body.eventId === undefined ? undefined : str(body.eventId) || null,
  };
}

/**
 * GET - sponsors, with whether each is paying today.
 *
 * Admins get every record. Everyone else gets only what the site shows: sponsors paying today, and founding
 * sponsors whose sponsorship has begun (they stay on the founding list after it ends). A sponsor entered before
 * its start date is a deal that may not be announced yet, so it is never public until the day it starts.
 */
export async function GET(request: NextRequest) {
  try {
    const today = todayInSanAntonio();
    const all = (await listSponsors()).map((s) => ({ ...s, active: isActiveSponsor(s, today) }));
    const email = await verifiedEmail(request).catch(() => null);
    const admin = email ? !(await requireAdmin(getDb(), email)) : false;
    const sponsors = admin ? all : all.filter((s) => s.active || (isFoundingSponsor(s) && s.startDate <= today));
    return NextResponse.json({ sponsors });
  } catch (error) {
    console.error('Sponsors fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch sponsors' }, { status: 500 });
  }
}

// POST - add a sponsor (admin only)
export async function POST(request: NextRequest) {
  try {
    const adminEmail = await verifiedEmail(request);
    if (!adminEmail) return NextResponse.json({ error: 'Sign in again' }, { status: 401 });
    const db = getDb();
    const denied = await requireAdmin(db, adminEmail);
    if (denied) return NextResponse.json({ error: denied }, { status: 403 });

    const body = await request.json();
    const f = fieldsFrom(body);
    const sponsor: SponsorRecord = {
      id: typeof body.id === 'string' ? body.id.trim().toLowerCase() : '',
      name: f.name ?? '',
      logo: f.logo ?? '',
      website: f.website ?? null,
      level: f.level as SponsorRecord['level'],
      startDate: f.startDate ?? '',
      endDate: f.endDate ?? '',
      eventId: f.level && isSponsorLevel(f.level) && isEventLevel(f.level) ? f.eventId ?? null : null,
    };
    const problem = invalid(sponsor) ?? (await overLimit(sponsor));
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });

    const ref = db.collection(COLLECTIONS.SPONSORS).doc(sponsor.id);
    if ((await ref.get()).exists) {
      return NextResponse.json({ error: 'A sponsor with this ID already exists' }, { status: 409 });
    }
    await ref.set({ ...sponsor, createdAt: new Date() });
    await logActivity({ actor: adminEmail.toLowerCase(), action: 'created', kind: 'sponsor', targetId: sponsor.id, label: sponsor.name });

    return NextResponse.json({ success: true, sponsor });
  } catch (error) {
    console.error('Create sponsor error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - change a sponsor (admin only). The id is permanent.
export async function PUT(request: NextRequest) {
  try {
    const adminEmail = await verifiedEmail(request);
    if (!adminEmail) return NextResponse.json({ error: 'Sign in again' }, { status: 401 });
    const db = getDb();
    const denied = await requireAdmin(db, adminEmail);
    if (denied) return NextResponse.json({ error: denied }, { status: 403 });

    const body = await request.json();
    const id = typeof body.id === 'string' ? body.id : '';
    const ref = db.collection(COLLECTIONS.SPONSORS).doc(id);
    const doc = id ? await ref.get() : null;
    if (!doc?.exists) return NextResponse.json({ error: 'Sponsor not found' }, { status: 404 });

    const before = doc.data() as SponsorRecord;
    const f = fieldsFrom(body);
    const updates: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(f)) if (v !== undefined) updates[k] = v;
    const merged = { ...before, ...updates, id } as SponsorRecord;
    // Moving a sponsor to a year-round level drops the event it presented.
    if (!isEventLevel(merged.level)) merged.eventId = updates.eventId = null;

    const problem = invalid(merged) ?? (await overLimit(merged));
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });

    updates.updatedAt = new Date();
    await ref.update(updates);
    await logActivity({
      actor: adminEmail.toLowerCase(),
      action: 'updated',
      kind: 'sponsor',
      targetId: id,
      label: merged.name,
      changes: diffFields(before as unknown as Record<string, unknown>, updates),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update sponsor error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - remove a sponsor (admin only). The Activity tab keeps the record, to restore it.
export async function DELETE(request: NextRequest) {
  try {
    const adminEmail = await verifiedEmail(request);
    if (!adminEmail) return NextResponse.json({ error: 'Sign in again' }, { status: 401 });
    const db = getDb();
    const denied = await requireAdmin(db, adminEmail);
    if (denied) return NextResponse.json({ error: denied }, { status: 403 });

    const { id } = await request.json();
    const ref = db.collection(COLLECTIONS.SPONSORS).doc(String(id ?? ''));
    const doc = id ? await ref.get() : null;
    if (!doc?.exists) return NextResponse.json({ error: 'Sponsor not found' }, { status: 404 });

    await ref.delete();
    await logActivity({
      actor: adminEmail.toLowerCase(),
      action: 'deleted',
      kind: 'sponsor',
      targetId: doc.id,
      label: doc.data()?.name || doc.id,
      snapshot: doc.data() ?? null,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete sponsor error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
