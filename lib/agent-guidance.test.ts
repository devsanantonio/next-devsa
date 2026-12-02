import { describe, expect, it } from 'vitest';
import { whenToUseSection } from './agent-guidance';

describe('whenToUseSection', () => {
  const s = whenToUseSection();
  it('is a llms.txt section that says when to reach for DEVSA and how to call it', () => {
    expect(s.startsWith('## When to use DEVSA')).toBe(true);
    for (const path of ['/api/events/feed', '/api/events/calendar', '/buildingtogether/', '/give-a-talk', '/organizers', '/llms-full.txt']) {
      expect(s).toContain(path);
    }
    expect(s).toContain('Accept: text/markdown');
    expect(s).toContain('Not a fit');
  });
});
