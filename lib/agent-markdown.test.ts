import { describe, expect, it } from 'vitest';
import { htmlToMarkdown, isMarkdownEligiblePath, notFoundMarkdown, wantsMarkdown } from './agent-markdown';

describe('wantsMarkdown', () => {
  it('answers Markdown when an agent asks for it', () => {
    expect(wantsMarkdown('text/markdown')).toBe(true);
    expect(wantsMarkdown('text/markdown, text/html;q=0.9')).toBe(true);
    expect(wantsMarkdown('text/markdown, */*')).toBe(true);
    expect(wantsMarkdown('text/html;q=0.5, text/markdown;q=0.8')).toBe(true);
  });

  it('keeps HTML for browsers and anyone who prefers it', () => {
    expect(wantsMarkdown(null)).toBe(false);
    expect(wantsMarkdown('*/*')).toBe(false);
    expect(wantsMarkdown('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8')).toBe(false);
    expect(wantsMarkdown('text/html, text/markdown;q=0.5')).toBe(false);
    expect(wantsMarkdown('text/markdown;q=0')).toBe(false);
  });
});

describe('isMarkdownEligiblePath', () => {
  it('covers pages but not APIs, Next internals or files', () => {
    expect(isMarkdownEligiblePath('/')).toBe(true);
    expect(isMarkdownEligiblePath('/events/some-event')).toBe(true);
    expect(isMarkdownEligiblePath('/api/events')).toBe(false);
    expect(isMarkdownEligiblePath('/_next/static/x.js')).toBe(false);
    expect(isMarkdownEligiblePath('/llms.txt')).toBe(false);
    expect(isMarkdownEligiblePath('/sitemap.xml')).toBe(false);
  });
});

describe('notFoundMarkdown', () => {
  it('explains the miss and links to llms.txt and the sitemap', () => {
    const md = notFoundMarkdown('/nope');
    expect(md.length).toBeGreaterThan(20);
    expect(md).toContain('`/nope`');
    expect(md).toContain('https://www.devsa.community/llms.txt');
    expect(md).toContain('https://www.devsa.community/sitemap.xml');
  });
});

describe('htmlToMarkdown', () => {
  it('reads an image inside a sentence as its alt text', () => {
    const md = htmlToMarkdown('<main><p>They run the rooms. <img src="/a.svg" alt="DEVSA"/> helps, and <img src="/a.svg" alt="DEVSA"/>’s calendar does too.<img alt="" src="/b.png"></p></main>', 'https://www.devsa.community/');
    expect(md).toContain('They run the rooms. DEVSA helps, and DEVSA’s calendar does too.');
  });

  it('keeps a nested list apart from the item that holds it', () => {
    const md = htmlToMarkdown('<main><ul><li><h3>A dream</h3><ol><li>Ribbons</li><li>River</li></ol></li></ul></main>', 'https://www.devsa.community/');
    expect(md).toMatch(/- A dream\s+- Ribbons\s+- River/);
  });

  it('puts the pieces of a streamed page back where they go', () => {
    const md = htmlToMarkdown(
      '<main><h1>One</h1><template id="P:1"></template><h2>Four</h2></main><script>x</script>' +
        '<div hidden id="S:1"><div><h2>Two</h2></div><template id="P:2"></template></div><script>$RS("S:1","P:1")</script>' +
        '<div hidden id="S:2"><p>Three</p></div><script>$RS("S:2","P:2")</script>',
      'https://www.devsa.community/',
    );
    expect(md).toMatch(/## One[\s\S]*### Two[\s\S]*Three[\s\S]*### Four/);
  });

  it('closes a gap before punctuation, but keeps the space before .NET', () => {
    const md = htmlToMarkdown('<main><p>What’s New in .NET 11 <b>today</b> , at noon .</p></main>', 'https://www.devsa.community/');
    expect(md).toContain('What’s New in .NET 11 today, at noon.');
  });

  const html = `<html><head><title>About DEVSA | DEVSA</title><meta name="description" content="Community &amp; builders."/></head>
  <body><nav><a href="/x">Nav link</a></nav><main><h1>Community infrastructure</h1><script>ignore()</script>
  <p>One channel for <a href="/events">the calendar</a>.</p><ul><li>Groups</li><li>Partners</li></ul>
  <noscript><p>Readable without JavaScript.</p></noscript></main><footer><p>Footer text</p></footer></body></html>`;
  const md = htmlToMarkdown(html, 'https://www.devsa.community/about');

  it('keeps the title, description and main content in order', () => {
    expect(md.startsWith('# About DEVSA | DEVSA')).toBe(true);
    expect(md).toContain('> Community & builders.');
    expect(md).toContain('## Community infrastructure');
    expect(md).toContain('One channel for [the calendar](https://www.devsa.community/events).');
    expect(md).toContain('- Groups\n\n- Partners');
    expect(md).toContain('Readable without JavaScript.');
  });

  it('drops scripts and navigation', () => {
    expect(md).not.toContain('ignore()');
    expect(md).not.toContain('Nav link');
    expect(md).not.toContain('Footer text');
  });

  it('keeps a space between words split across spans', () => {
    const out = htmlToMarkdown('<main><h1><span>Community infrastructure</span><span>for builders</span>.</h1><p><span>Sept 2023</span><span>Started</span></p></main>', 'u');
    expect(out).toContain('## Community infrastructure for builders.');
    expect(out).toContain('Sept 2023 Started');
  });

  it('reads no-JavaScript text that sits outside <main>', () => {
    const out = htmlToMarkdown('<body><main><div></div></main><noscript><article><h1>Event</h1><p>Wednesday at Geekdom.</p></article></noscript></body>', 'u');
    expect(out).toContain('## Event');
    expect(out).toContain('Wednesday at Geekdom.');
  });
});
