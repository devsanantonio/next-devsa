import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isMarkdownEligiblePath, wantsMarkdown } from "@/lib/agent-markdown";

const OLD_DOMAINS = ["devsanantonio.com", "www.devsanantonio.com"];

/**
 * Vercel's own address for the production site. It answered 200 with a full copy of every page, and search engines
 * kept it: in January 2027 it was the first result for "DEVSA San Antonio", with the site's old description, and
 * www.devsa.community wasn't listed. Pages go to the real address. /api stays, because Vercel calls the crons on
 * this host and a cron doesn't follow redirects.
 */
const VERCEL_HOST = "v0-nextdevsa.vercel.app";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0]; // strip port if present

  const isApi = request.nextUrl.pathname === "/api" || request.nextUrl.pathname.startsWith("/api/");
  if (host && (OLD_DOMAINS.includes(host) || (host === VERCEL_HOST && !isApi))) {
    const url = new URL(request.url);
    url.hostname = "www.devsa.community";
    url.protocol = "https:";
    url.port = "";

    return NextResponse.redirect(url.toString(), 301); // permanent redirect
  }

  /**
   * Pass the requested path through as a header.
   *
   * `not-found.tsx` has no other way to know what was asked for: there is no
   * server API for the current pathname, and reaching for `usePathname` makes
   * the whole 404 a client component — which meant the page server-rendered as
   * "Loading..." and only painted the actual 404 after hydration. Echoing the
   * failed path is worth keeping; a 404 that needs JavaScript to say anything
   * is not.
   */
  /**
   * Markdown for AI agents (lib/agent-markdown.ts): a page request that prefers text/markdown is answered by
   * /api/agent-markdown on the same URL.
   */
  const { pathname, search } = request.nextUrl;
  const page = isMarkdownEligiblePath(pathname);
  if (page && (request.method === "GET" || request.method === "HEAD") && wantsMarkdown(request.headers.get("accept"))) {
    // The page's path travels as a header: query parameters on a rewrite target don't reach the route.
    const mdHeaders = new Headers(request.headers);
    mdHeaders.set("x-agent-markdown-path", pathname + search);
    return NextResponse.rewrite(new URL("/api/agent-markdown", request.url), { request: { headers: mdHeaders } });
  }

  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);
  // Vary: Accept for pages is set in next.config.ts; set here, Next's own Vary replaced it.
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Run on all routes except Next.js internals and static assets
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
