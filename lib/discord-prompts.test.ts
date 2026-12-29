import { describe, expect, it } from 'vitest';
import { ADVENT, BUILD_PROMPTS, JANUARY_2027, POLLS, QUESTIONS, SEASONS, promptForDay, seasonFor } from './discord-prompts';

const adventPolls = ADVENT.flatMap((d) => (d.prompt.kind === 'poll' ? [d.prompt.poll] : []));
const dated = Object.values(JANUARY_2027);
const datedPolls = dated.flatMap((d) => (d.kind === 'poll' ? [d.poll] : []));
const allPolls = [...POLLS, ...SEASONS.flatMap((s) => s.polls), ...adventPolls, ...datedPolls];

describe('Discord prompts', () => {
  it("fits every poll inside Discord's limits", () => {
    for (const poll of allPolls) {
      expect(poll.question.length).toBeLessThanOrEqual(300);
      expect(poll.answers.length).toBeGreaterThanOrEqual(2);
      expect(poll.answers.length).toBeLessThanOrEqual(10);
      for (const a of poll.answers) expect(a.length).toBeLessThanOrEqual(55);
    }
  });

  it('keeps every message well under 2000 characters', () => {
    // The countdown's LeetCode days carry an example and a spoilered answer, so they run longer; Discord's limit is 2000.
    for (const d of ADVENT) if (d.prompt.kind !== 'poll') expect(d.prompt.text.length, d.date).toBeLessThan(1200);
    for (const t of [...QUESTIONS, ...BUILD_PROMPTS, ...SEASONS.flatMap((s) => [...s.questions, ...s.build])]) {
      expect(t.length).toBeLessThan(400);
    }
  });

  it('posts a question Monday and Wednesday, a poll Tuesday and Thursday, build-and-tell Friday, nothing on weekends', () => {
    // The week of 2026-09-14, outside every season
    expect(promptForDay('2026-09-14')?.kind).toBe('question');
    expect(promptForDay('2026-09-15')?.kind).toBe('poll');
    expect(promptForDay('2026-09-16')?.kind).toBe('question');
    expect(promptForDay('2026-09-17')?.kind).toBe('poll');
    expect(promptForDay('2026-09-18')?.kind).toBe('build');
    expect(promptForDay('2026-09-19')).toBeNull();
    expect(promptForDay('2026-09-20')).toBeNull();
  });

  it('does not repeat a general question for seven months', () => {
    const seen = new Set<string>();
    for (let d = Date.UTC(2026, 9, 19); d < Date.UTC(2026, 9, 19) + 30 * 7 * 86_400_000; d += 86_400_000) {
      const p = promptForDay(new Date(d).toISOString().slice(0, 10));
      if (p?.kind === 'question' && !p.season) {
        expect(seen.has(p.text)).toBe(false);
        seen.add(p.text);
      }
    }
  });

  it('leads with the "What are you into?" topics, and a season pauses them rather than skipping them', () => {
    // Monday Oct 19 is the first post; Halloween then runs Oct 20 – Nov 2.
    expect(promptForDay('2026-10-19')).toMatchObject({ kind: 'question', text: QUESTIONS[0] });
    expect(promptForDay('2026-11-03')).toMatchObject({ kind: 'poll', poll: POLLS[0] });
    expect(promptForDay('2026-11-04')).toMatchObject({ kind: 'question', text: QUESTIONS[1] });
    expect(promptForDay('2026-11-06')).toMatchObject({ kind: 'build', text: BUILD_PROMPTS[0] });
    expect(promptForDay('2026-11-09')).toMatchObject({ kind: 'question', text: QUESTIONS[2] });
  });

  it('switches to the season while it runs', () => {
    expect(seasonFor('2026-10-20')?.season.name).toBe('Halloween and Día de los Muertos');
    expect(seasonFor('2026-11-02')?.season.name).toBe('Halloween and Día de los Muertos');
    expect(seasonFor('2026-11-03')).toBeNull();
    expect(seasonFor('2026-12-28')?.season.name).toBe('Holidays');
    expect(seasonFor('2026-12-25')).toBeNull(); // the Christmas countdown, not a season
    expect(seasonFor('2027-01-04')?.season.name).toBe('New Year');
    expect(seasonFor('2027-04-21')?.season.name).toBe('Fiesta');
  });

  it('finds Thanksgiving week however the calendar falls', () => {
    // Thanksgiving 2026 is Nov 26; 2027 is Nov 25.
    expect(seasonFor('2026-11-23')?.season.name).toBe('Thanksgiving');
    expect(seasonFor('2026-11-27')?.season.name).toBe('Thanksgiving');
    expect(seasonFor('2026-11-20')).toBeNull();
    expect(seasonFor('2026-11-30')).toBeNull();
    expect(seasonFor('2027-11-22')?.season.name).toBe('Thanksgiving');
  });

  it('starts each season list at its top, whatever weekday the season opens on', () => {
    const newYear = SEASONS.find((s) => s.name === 'New Year')!;
    // January 1, 2027 is a Friday
    expect(promptForDay('2027-01-01')).toMatchObject({ text: newYear.build[0] });
    expect(promptForDay('2027-01-04')).toMatchObject({ text: newYear.questions[0] });
    expect(promptForDay('2027-01-05')).toMatchObject({ poll: newYear.polls[0] });
    expect(promptForDay('2027-01-06')).toMatchObject({ text: newYear.questions[1] });
    expect(promptForDay('2027-01-08')).toMatchObject({ text: newYear.build[1] });
    expect(promptForDay('2026-12-30')).toMatchObject({ text: 'What’s the best thing you built or learned this year?' });
    // Día de los Muertos keeps its days
    for (const day of ['2026-11-02', '2027-11-01', '2028-11-01']) {
      expect(promptForDay(day), day).toMatchObject({ text: expect.stringContaining('ofrenda') });
    }
  });

  it('gives January 11 to 29, 2027 its own prompts, the right kind each weekday, none back in the general banks', () => {
    const kinds = ['question', 'poll', 'question', 'poll', 'build'];
    const banked = [...QUESTIONS, ...BUILD_PROMPTS, ...POLLS.map((p) => p.question)];
    for (const [key, d] of Object.entries(JANUARY_2027)) {
      expect(d.kind, key).toBe(kinds[new Date(`${key}T00:00:00Z`).getUTCDay() - 1]);
      expect(promptForDay(key), key).toEqual(d);
      expect(banked, key).not.toContain(d.kind === 'poll' ? d.poll.question : d.text);
    }
    expect(dated.length).toBe(15);
  });

  it('never repeats a prompt inside a season', () => {
    for (const [from, to] of [
      ['2026-10-20', '2026-11-02'],
      ['2026-12-26', '2026-12-31'],
      ['2027-01-01', '2027-01-10'],
      ['2027-04-12', '2027-04-26'],
      ['2026-11-23', '2026-11-27'],
    ]) {
      const seen = new Set<string>();
      for (let d = Date.parse(`${from}T00:00:00Z`); d <= Date.parse(`${to}T00:00:00Z`); d += 86_400_000) {
        const p = promptForDay(new Date(d).toISOString().slice(0, 10));
        if (!p) continue;
        const key = p.kind === 'poll' ? p.poll.question : p.text;
        expect(seen.has(key), `${from}: ${key}`).toBe(false);
        seen.add(key);
      }
    }
  });

  it('counts down every day, December 1 to 23, weekends included, without repeating', () => {
    expect(ADVENT.map((d) => d.date)).toEqual(Array.from({ length: 23 }, (_, i) => `12-${String(i + 1).padStart(2, '0')}`));
    const seen = new Set<string>();
    for (let n = 1; n <= 23; n++) {
      const p = promptForDay(`2026-12-${String(n).padStart(2, '0')}`);
      expect(p?.advent?.date).toBe(`12-${String(n).padStart(2, '0')}`);
      const key = p!.kind === 'poll' ? p!.poll.question : p!.text;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
    // Christmas Eve and Day post nothing (Jesse posts by hand); Saturday Dec 5 posts; a Saturday after the season doesn't.
    expect(promptForDay('2026-12-24')).toBeNull();
    expect(promptForDay('2026-12-25')).toBeNull();
    expect(promptForDay('2026-12-05')).not.toBeNull();
    expect(promptForDay('2027-01-16')).toBeNull();
  });

  it('pauses the general banks through the countdown rather than skipping them', () => {
    // Nov 30 is a general question; the next general question after the countdown, the holidays
    // and January's dated prompts is the one that followed it.
    const before = promptForDay('2026-11-30');
    const after = promptForDay('2027-02-01');
    expect(before?.kind).toBe('question');
    expect(after?.kind).toBe('question');
    if (before?.kind === 'question' && after?.kind === 'question') {
      expect(QUESTIONS.indexOf(after.text)).toBe(QUESTIONS.indexOf(before.text) + 1);
    }
  });

  it('varies the countdown emoji, never the same two days running', () => {
    for (let i = 1; i < ADVENT.length; i++) expect(ADVENT[i].emoji, ADVENT[i].date).not.toBe(ADVENT[i - 1].emoji);
  });

  it('hides every Jeopardy reply behind a spoiler', () => {
    const jeopardy = ADVENT.filter((d) => d.prompt.kind === 'question' && d.prompt.text.includes('Jeopardy'));
    expect(jeopardy.length).toBe(3);
    for (const d of jeopardy) if (d.prompt.kind === 'question') expect(d.prompt.text).toMatch(/\|\|\*\*What (is|are) [\s\S]+\|\|/);
  });

  it('runs the AI agent thread in order: image, video, soundtrack, game', () => {
    const steps = ADVENT.filter((d) => d.topic.startsWith('Your agent')).map((d) => d.topic.split(': ')[1]);
    expect(steps).toEqual(['the image', 'the video', 'the soundtrack', 'the game']);
  });
});
