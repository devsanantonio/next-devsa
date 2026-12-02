import { NextRequest } from 'next/server';
import { buildLlmsText } from '@/lib/llms';
import { htmlToMarkdown, notFoundMarkdown, SITE } from '@/lib/agent-markdown';

/**
 * The Markdown answer for a page, for an agent that sent `Accept: text/markdown` (proxy.ts rewrites those
 * requests here, keeping the page's own URL). See lib/agent-markdown.ts.
 *
 * The homepage answers with the site summary, the same Markdown as /llms.txt. Any other page is fetched as HTML
 * from this same deployment and turned into Markdown, so it can never drift from what the page says; a page that
 * answers 404 gets a 404 with a short Markdown note instead. Every answer carries `Vary: Accept`, so a cache
 * never hands Markdown to a browser or HTML to an agent.
 */
export const dynamic = 'force-dynamic';

const headers = (status: number) => ({
  status,
  headers: {
    'Content-Type': 'text/markdown; charset=utf-8',
    Vary: 'Accept',
    // the HTML page is the canonical copy
    'X-Robots-Tag': 'noindex',
  },
});

export async function GET(request: NextRequest) {
  const raw = request.headers.get('x-agent-markdown-path') || request.nextUrl.searchParams.get('path') || '/';
  const path = raw.startsWith('/') ? raw : `/${raw}`;

  if (path === '/') {
    return new Response(await buildLlmsText({ full: false }), headers(200));
  }

  try {
    // Accept: text/html, so the proxy serves the page rather than sending it back here.
    const res = await fetch(new URL(path, request.nextUrl.origin), {
      headers: { Accept: 'text/html' },
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 404) return new Response(notFoundMarkdown(path), headers(404));
    if (!res.ok) return new Response(notFoundMarkdown(path), headers(res.status));
    const finalPath = new URL(res.url).pathname;
    return new Response(htmlToMarkdown(await res.text(), `${SITE}${finalPath}`), headers(200));
  } catch {
    return new Response(`# Temporarily unavailable\n\nThis page couldn't be converted to Markdown just now. The HTML version is at ${SITE}${path}, and a summary of the site is at ${SITE}/llms.txt.\n`, headers(503));
  }
}

export const HEAD = GET;
