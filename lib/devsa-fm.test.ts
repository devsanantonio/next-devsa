import { describe, expect, it } from 'vitest';
import { FM_EDITIONS, editionScene, featuredEdition, fmLength } from './devsa-fm';

// The /fm hero follows this. An edition with no featureUntil at the top of the list leads until a newer one is added.
const at = (iso: string) => new Date(iso);

describe('the DEVSA FM schedule', () => {
  it('leads with A dream in San Antonio and its ribbons, across New Year and the end of January', () => {
    for (const iso of ['2026-12-31T22:00:00-06:00', '2027-01-01T00:00:00-06:00', '2027-02-01T00:00:00-06:00']) {
      const now = at(iso);
      expect(featuredEdition(now).key).toBe('dream');
      expect(editionScene(featuredEdition(now), now).video).toContain('ribbons-dream');
    }
  });

  it('gives every edition at least one scene and a music credit, and rounds its length to the minute', () => {
    for (const e of FM_EDITIONS) {
      expect(e.scenes.length).toBeGreaterThan(0);
      expect(e.music.credit).toBeTruthy();
    }
    expect(fmLength(FM_EDITIONS[0])).toBe('2h 33m');
    expect(fmLength(FM_EDITIONS[1])).toBe('2h 30m');
  });
});
