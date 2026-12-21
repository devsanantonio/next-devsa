import { NextRequest, NextResponse } from 'next/server';
import { communityDocs, publishedEventDocs } from '@/lib/public-data';
import { isListed } from '@/lib/event-visibility';
import { eventDescriptionToPlainText } from '@/lib/event-markdown';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.devsa.community';
export const EVENT_TIMEZONE = 'America/Chicago';
export const DEVSA_NAMESPACE = 'https://www.devsa.community/ns/event-feed/1.0';

type FeedScope = 'upcoming' | 'past';

type FeedConfig = {
  scope: FeedScope;
  selfPath: '/api/events/feed' | '/api/events/feed/past';
  channelTitle: string;
  defaultDescription: string;
  filteredDescriptionPrefix: string;
  sourceTitle: string;
  includeRsvp: boolean;
};

type FeedHost = {
  id: string;
  name: string;
};

type FeedEvent = {
  title: string;
  slug: string;
  date: string;
  communityIds: string[];
  endTime?: string;
  venue: string;
  address: string;
  location: string;
  description: string;
  communityName: string;
  hosts: FeedHost[];
  eventType: string;
  rsvpEnabled: boolean;
  externalUrl: string;
  createdAt: string | Date;
};

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function truncateAtWordBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;

  const truncated = text.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');
  const safeText = lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated;

  return `${safeText.trimEnd()}...`;
}

function formatIsoInTimeZone(dateInput: string, timeZone: string): string {
  const date = new Date(dateInput);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'shortOffset',
  }).formatToParts(date);

  const lookup = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const offsetValue = lookup.timeZoneName || 'GMT';
  const offsetMatch = offsetValue.match(/(?:GMT|UTC)([+-])(\d{1,2})(?::?(\d{2}))?/);
  const offset = offsetMatch
    ? `${offsetMatch[1]}${offsetMatch[2].padStart(2, '0')}:${(offsetMatch[3] || '00').padStart(2, '0')}`
    : '+00:00';

  return `${lookup.year}-${lookup.month}-${lookup.day}T${lookup.hour}:${lookup.minute}:${lookup.second}${offset}`;
}

// Both reads come from the shared public cache (lib/public-data.ts), cleared on every admin write. Each feed request
// used to read every published event and every community straight from Firestore, about 233 document reads, and
// calendar apps and feed readers poll these all day (December 2026: the reads kept the month over its $5 budget
// after the homepage was cached).
async function buildCommunityLookup() {
  const communityLookup = new Map<string, string>();

  try {
    for (const doc of await communityDocs()) {
      communityLookup.set(doc.id, (doc.data.name as string) || doc.id);
    }
  } catch {
    // Firestore unavailable for communities — proceed with IDs
  }

  return communityLookup;
}

async function fetchFeedEvents(requestedCommunityIds: string[]): Promise<FeedEvent[]> {
  const communityLookup = await buildCommunityLookup();
  const docs = await publishedEventDocs();

  // Link-only events stay out of both feeds, and so out of every site and bot
  // that consumes them.
  return docs
    .filter((doc) => isListed(doc.data))
    .map((doc): FeedEvent => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = doc.data as Record<string, any>;
      const communityIds = (data.communityId || '').split(',').map((id: string) => id.trim()).filter(Boolean);
      const hosts: FeedHost[] = communityIds.map((id: string) => ({
        id,
        name: communityLookup.get(id) || data.communityName || id,
      }));
      const fallbackCommunityName = typeof data.communityName === 'string' ? data.communityName.trim() : '';
      const communityName = hosts.length > 0
        ? hosts.map(host => host.name).join(', ')
        : fallbackCommunityName;
      const venue = (data.venue || '') as string;
      const address = (data.address || '') as string;
      const location = (venue || data.location || '') as string;

      return {
        title: data.title as string,
        slug: data.slug as string,
        date: data.date as string,
        communityIds,
        endTime: data.endTime as string | undefined,
        venue,
        address,
        location,
        description: data.description as string,
        communityName,
        hosts: hosts.length > 0 || !fallbackCommunityName
          ? hosts
          : [{ id: '', name: fallbackCommunityName }],
        eventType: (data.eventType || 'in-person') as string,
        rsvpEnabled: Boolean(data.rsvpEnabled),
        externalUrl: (data.url || '') as string,
        createdAt: (data.createdAt as { toDate?: () => Date })?.toDate?.()?.toISOString() || data.createdAt || data.date,
      } satisfies FeedEvent;
    })
    .filter((event: FeedEvent) => (
      requestedCommunityIds.length === 0 ||
      event.communityIds.some((id: string) => requestedCommunityIds.includes(id))
    ));
}

function buildItemXml(event: FeedEvent, config: FeedConfig): string {
  const eventUrl = `${SITE_URL}/events/${event.slug}`;
  const eventDate = new Date(event.date);
  const detailsUrl = eventUrl;
  const rsvpUrl = config.includeRsvp
    ? (event.externalUrl || (event.rsvpEnabled ? `${eventUrl}#rsvp` : ''))
    : '';
  const rsvpMode = config.includeRsvp
    ? (event.externalUrl ? 'external' : event.rsvpEnabled ? 'internal' : '')
    : '';
  const dateStr = eventDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: EVENT_TIMEZONE,
  });
  const timeStr = eventDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: EVENT_TIMEZONE,
  });

  const plainDescription = eventDescriptionToPlainText(stripHtml(event.description), { singleLine: true });
  const truncatedPlainDescription = plainDescription
    ? truncateAtWordBoundary(plainDescription, 300)
    : '';
  const formatLabel = event.eventType === 'virtual' ? 'Virtual' : event.eventType === 'hybrid' ? 'Hybrid' : 'In-Person';
  const categories = [formatLabel, ...event.hosts.map(host => host.name).filter(Boolean)];
  const locationLabel = event.address && event.venue
    ? `${event.venue}, ${event.address}`
    : event.location;

  const descriptionParts = [`${dateStr} at ${timeStr} CT`];
  if (event.location) descriptionParts.push(event.location);
  descriptionParts.push(`Format: ${formatLabel}`);
  if (event.communityName) descriptionParts.push(`Hosted by ${event.communityName}`);
  if (truncatedPlainDescription) descriptionParts.push(truncatedPlainDescription);

  const pubDate = typeof event.createdAt === 'string'
    ? new Date(event.createdAt).toUTCString()
    : eventDate.toUTCString();
  const categoryFields = categories
    .map(category => `      <category>${escapeXml(category)}</category>`)
    .join('\n');
  const extensionFields = [
    `      <devsa:eventStart>${escapeXml(formatIsoInTimeZone(event.date, EVENT_TIMEZONE))}</devsa:eventStart>`,
    event.endTime ? `      <devsa:eventEnd>${escapeXml(formatIsoInTimeZone(event.endTime, EVENT_TIMEZONE))}</devsa:eventEnd>` : null,
    `      <devsa:eventTimezone>${EVENT_TIMEZONE}</devsa:eventTimezone>`,
    `      <devsa:eventType>${escapeXml(event.eventType)}</devsa:eventType>`,
    truncatedPlainDescription ? `      <devsa:description>${escapeXml(truncatedPlainDescription)}</devsa:description>` : null,
    event.venue ? `      <devsa:venue>${escapeXml(event.venue)}</devsa:venue>` : null,
    event.address ? `      <devsa:address>${escapeXml(event.address)}</devsa:address>` : null,
    locationLabel ? `      <devsa:locationLabel>${escapeXml(locationLabel)}</devsa:locationLabel>` : null,
    ...event.hosts
      .filter(host => host.name)
      .map(host => host.id
        ? `      <devsa:host id="${escapeXml(host.id)}">${escapeXml(host.name)}</devsa:host>`
        : `      <devsa:host>${escapeXml(host.name)}</devsa:host>`),
    `      <devsa:detailsUrl>${escapeXml(detailsUrl)}</devsa:detailsUrl>`,
    rsvpUrl ? `      <devsa:rsvpUrl>${escapeXml(rsvpUrl)}</devsa:rsvpUrl>` : null,
    rsvpMode ? `      <devsa:rsvpMode>${escapeXml(rsvpMode)}</devsa:rsvpMode>` : null,
    `      <devsa:link rel="details">${escapeXml(detailsUrl)}</devsa:link>`,
    rsvpUrl ? `      <devsa:link rel="rsvp">${escapeXml(rsvpUrl)}</devsa:link>` : null,
  ].filter(Boolean).join('\n');

  return `    <item>
      <title>${escapeXml(event.title)}</title>
      <link>${escapeXml(eventUrl)}</link>
      <guid isPermaLink="true">${escapeXml(eventUrl)}</guid>
      <description>${escapeXml(descriptionParts.join(' · '))}</description>
      <pubDate>${pubDate}</pubDate>
      <source url="${escapeXml(`${SITE_URL}${config.selfPath}`)}">${config.sourceTitle}</source>
${categoryFields}
${extensionFields}
    </item>`;
}

export async function buildEventFeedResponse(request: NextRequest, config: FeedConfig) {
  const requestedCommunityIds = request.nextUrl.searchParams
    .get('communityId')
    ?.split(',')
    .map(id => id.trim())
    .filter(Boolean) || [];

  const now = new Date();
  const allEvents = await fetchFeedEvents(requestedCommunityIds);
  const events = allEvents
    .filter(event => config.scope === 'upcoming'
      ? new Date(event.date) >= now
      : new Date(event.date) < now)
    .sort((a, b) => config.scope === 'upcoming'
      ? new Date(a.date).getTime() - new Date(b.date).getTime()
      : new Date(b.date).getTime() - new Date(a.date).getTime());

  const lastBuildDate = new Date().toUTCString();
  const channelSuffix = requestedCommunityIds.length > 0
    ? `: ${requestedCommunityIds.join(', ')}`
    : '';
  const channelDescription = requestedCommunityIds.length > 0
    ? `${config.filteredDescriptionPrefix} ${requestedCommunityIds.join(', ')}.`
    : config.defaultDescription;
  const items = events.map(event => buildItemXml(event, config)).join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:devsa="${DEVSA_NAMESPACE}">
  <channel>
    <title>${config.channelTitle}${escapeXml(channelSuffix)}</title>
    <link>${SITE_URL}/events</link>
    <atom:link href="${SITE_URL}${config.selfPath}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(channelDescription)}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <generator>devsa.community</generator>
    <docs>https://www.rssboard.org/rss-specification</docs>
    <image>
      <url>${SITE_URL}/devsa-logo.png</url>
      <title>${config.channelTitle}</title>
      <link>${SITE_URL}/events</link>
    </image>
${items}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
    },
  });
}
