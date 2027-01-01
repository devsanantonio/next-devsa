import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/firebase-admin', () => ({ getDb: () => null, COLLECTIONS: {} }));
vi.mock('@/lib/public-data', () => ({ publishedEventDocs: async () => [] }));

import { countRecord } from './calendar-record';

const many = (n: number, date: string) => Array.from({ length: n }, () => ({ date }));

describe('the calendar record', () => {
  const events = [...many(190, '2026-06-01T23:00:00.000Z'), ...many(60, '2027-01-20T18:00:00.000Z')];

  it('keeps 2026 in the total after New Year', () => {
    expect(countRecord(events, new Date('2026-12-31T23:59:00-06:00'))).toEqual({ in2026: 190, since2024: '600+' });
    expect(countRecord(events, new Date('2027-01-01T00:01:00-06:00'))).toEqual({ in2026: 190, since2024: '600+' });
    expect(countRecord(events, new Date('2028-01-01T00:01:00-06:00'))).toEqual({ in2026: 190, since2024: '600+' });
  });

  it('counts an event only once it has happened, and never a link-only one', () => {
    const more = [...events, ...many(100, '2027-03-01T18:00:00.000Z'), { date: '2026-06-02', unlisted: true }];
    expect(countRecord(more, new Date('2027-02-01T12:00:00-06:00')).since2024).toBe('600+');
    expect(countRecord(more, new Date('2027-04-01T12:00:00-06:00')).since2024).toBe('700+');
    expect(countRecord(more, new Date('2027-04-01T12:00:00-06:00')).in2026).toBe(190);
  });
});
