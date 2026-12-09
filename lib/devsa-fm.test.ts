import { describe, expect, it } from 'vitest';
import { FM_EDITIONS, editionScene, featuredEdition, fmLength } from './devsa-fm';

// The /fm hero and the footer strip follow this schedule; Central time, so the switch is at local midnight.
const at = (iso: string) => new Date(iso);

describe('the DEVSA FM schedule', () => {
  it('leads with the Christmas edition and the DEVSA TV ep1 tree through December', () => {
    const now = at('2026-12-31T23:59:00-06:00');
    expect(featuredEdition(now).key).toBe('christmas');
    expect(editionScene(featuredEdition(now), now).video).toContain('tree-christmas');
  });

  it('switches to the ep2 New Year fireworks on New Year\'s Day, still the Christmas edition', () => {
    const now = at('2027-01-01T00:00:00-06:00');
    expect(featuredEdition(now).key).toBe('christmas');
    expect(editionScene(featuredEdition(now), now).video).toContain('finale-new-year');
  });

  it('hands over to the night edition and the River Walk on February 1', () => {
    const now = at('2027-02-01T00:00:00-06:00');
    expect(featuredEdition(now).key).toBe('night');
    expect(editionScene(featuredEdition(now), now).video).toContain('riverwalk-night');
  });

  it('gives every edition at least one scene and a music credit, and rounds 8999 s to 2h 30m', () => {
    for (const e of FM_EDITIONS) {
      expect(e.scenes.length).toBeGreaterThan(0);
      expect(e.music.credit).toBeTruthy();
    }
    expect(fmLength(FM_EDITIONS[0])).toBe('2h 30m');
  });
});
