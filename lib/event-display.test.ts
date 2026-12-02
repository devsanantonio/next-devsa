import { describe, expect, it } from 'vitest';
import { getEventStatus } from './event-display';

// The homepage's "Where to Be Next" reads these to label the lead event and drop it once it ends.
describe('getEventStatus', () => {
  // An 8-9 PM CST event on Tuesday, December 1, 2026 (02:00-03:00 UTC on the 2nd).
  const ev = { date: '2026-12-02T02:00:00.000Z', endTime: '2026-12-02T03:00:00.000Z' };

  it('is upcoming before it starts, happening during, and ended after its own end time', () => {
    expect(getEventStatus(ev, new Date('2026-12-02T01:30:00Z'))).toBe('upcoming');
    expect(getEventStatus(ev, new Date('2026-12-02T02:30:00Z'))).toBe('happening');
    // 9:08 PM CST, the moment the homepage still showed it as "tonight"
    expect(getEventStatus(ev, new Date('2026-12-02T03:08:00Z'))).toBe('ended');
  });

  it('assumes two hours when no end time is given', () => {
    const open = { date: '2026-12-02T02:00:00.000Z' };
    expect(getEventStatus(open, new Date('2026-12-02T03:30:00Z'))).toBe('happening');
    expect(getEventStatus(open, new Date('2026-12-02T04:01:00Z'))).toBe('ended');
  });
});
