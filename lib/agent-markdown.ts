/**
 * Markdown for AI agents (December 2026).
 *
 * An agent that asks for `Accept: text/markdown` gets Markdown instead of HTML, on the same URL (the
 * acceptmarkdown.com convention): proxy.ts rewrites such requests to /api/agent-markdown, which answers with
 * `Content-Type: text/markdown` and `Vary: Accept`. Browsers, which never send text/markdown, are untouched.
 * A path that doesn't exist answers 404 with a short Markdown body pointing at llms.txt and the sitemap.
 *
 * Pure functions only, so they can be tested without Firestore or a server.
 */

export const SITE = "https://www.devsa.community"

/** One media range from an Accept header, with its quality (q). */
function ranges(accept: string): { type: string; q: number }[] {
  return accept
    .split(",")
    .map((part) => {
      const [type, ...params] = part.trim().toLowerCase().split(";").map((s) => s.trim())
      const qParam = params.find((p) => p.startsWith("q="))
      const q = qParam ? Number(qParam.slice(2)) : 1
      return { type, q: Number.isFinite(q) ? q : 0 }
    })
    .filter((r) => r.type)
}

/**
 * Whether a request prefers Markdown to HTML. True only when text/markdown is named explicitly with a
 * quality above zero and at least as high as anything that would match HTML (text/html, text/*, *\/*).
 * A browser's Accept never names text/markdown, so it always gets HTML.
 */
export function wantsMarkdown(accept: string | null | undefined): boolean {
  if (!accept) return false
  const rs = ranges(accept)
  const md = Math.max(0, ...rs.filter((r) => r.type === "text/markdown").map((r) => r.q))
  if (md <= 0) return false
  const html = Math.max(0, ...rs.filter((r) => r.type === "text/html" || r.type === "text/*" || r.type === "*/*").map((r) => r.q))
  return md >= html
}

/**
 * Paths the proxy may answer in Markdown: pages, not API routes, Next internals or files with an
 * extension (llms.txt, images, feeds), which already have their own types.
 */
export function isMarkdownEligiblePath(pathname: string): boolean {
  if (pathname.startsWith("/api/") || pathname.startsWith("/_next/") || pathname === "/api") return false
  const last = pathname.split("/").pop() ?? ""
  return !last.includes(".")
}

/** The Markdown body for a path that doesn't exist. */
export function notFoundMarkdown(pathname: string): string {
  return `# Page not found

There is no page at \`${pathname}\` on devsa.community. It may have moved, or the address may be mistyped.

Where to go instead:

- [Site summary for AI agents (llms.txt)](${SITE}/llms.txt)
- [Full summary, with every group and partner (llms-full.txt)](${SITE}/llms-full.txt)
- [Sitemap](${SITE}/sitemap.xml)
- [Community calendar](${SITE}/events)
- [Groups and partners](${SITE}/buildingtogether)
`
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", nbsp: " " }
const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z0-9#]+);/gi, (m, e) => ENTITIES[e.toLowerCase()] ?? m)
// Block-ish boundaries (line breaks, the end of a span or div) become spaces, so "<span>A</span><span>B</span>"
// reads "A B" rather than "AB"; other tags are dropped. An image reads as its alt text: pages set DEVSA as its mark
// inside a sentence, which read "doesn't run them" with no subject.
const text = (s: string) =>
  decode(s.replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/gi, " $1 ").replace(/<br\s*\/?>|<\/(span|div|p|li|dt|dd)>/gi, " ").replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .replace(/\s+([.,:;!?])(?![A-Za-z0-9])/g, "$1")
    .replace(/\s+(['’]s\b)/g, "$1")
    .trim()

/**
 * Puts a streamed page back together. React sends a long page in pieces: a <template id="P:1"> (or B:1) where a piece goes,
 * and the piece itself later, in <div hidden id="S:1">, for a script to move. Nothing runs the script here, so in
 * production the sections after the first piece of /buildingtogether and DreamTech were left out (January 2027).
 */
export function inPlace(html: string): string {
  const pieces = new Map<string, string>()
  const rest = html.replace(/<div hidden id="S:([0-9a-f]+)">([\s\S]*?)<\/div>(?=<script>\$R)/gi, (_, id, piece) => {
    pieces.set(id, piece)
    return ""
  })
  if (!pieces.size) return html
  const fill = (h: string, depth = 0): string =>
    depth > 20 ? h : h.replace(/<template id="[PB]:([0-9a-f]+)"><\/template>/gi, (m, id) => (pieces.has(id) ? fill(pieces.get(id)!, depth + 1) : m))
  return fill(rest)
}

/**
 * A page's HTML as readable Markdown: its title and description, then the headings, paragraphs, list items
 * and links of its main content, in order. Not a full converter; it keeps what an agent reads a page for and
 * drops navigation, scripts and styling. `<noscript>` content counts, since pages put their no-JavaScript
 * text there.
 */
export function htmlToMarkdown(html: string, url: string): string {
  const title = text(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "")
  const description = decode(html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1] ?? "")
  html = inPlace(html)
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html.match(/<body[\s\S]*?<\/body>/i)?.[0] ?? html
  // A page's no-JavaScript text can sit outside <main> (the event pages put it after the client component), so
  // every <noscript> block is read as well; text already seen in <main> isn't repeated.
  const noscript = [...html.matchAll(/<noscript[^>]*>([\s\S]*?)<\/noscript>/gi)].map((m) => m[1]).join("")
  const body = (main.includes(noscript) ? main : main + noscript)
    .replace(/<(script|style|svg|template)[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/?noscript[^>]*>/gi, "")
    .replace(/<(nav|footer|header)[\s\S]*?<\/\1>/gi, "")

  // A list inside a list item: end the outer item where the inner list begins, or its text runs into the first inner item.
  const flat = body.replace(/<(ul|ol)\b/gi, "</li><$1")

  const out: string[] = []
  const seen = new Set<string>()
  const re = /<(h[1-6]|p|li|blockquote|dt|dd)\b[^>]*>([\s\S]*?)<\/\1>/gi
  for (let m = re.exec(flat); m; m = re.exec(flat)) {
    const tag = m[1].toLowerCase()
    // links inside a block become Markdown links
    const inner = m[2].replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
      // a logo link can carry its name twice, as the image's alt and as its hover label
      const l = text(label).replace(/^(.+) \1$/, "$1")
      if (!l) return ""
      const abs = href.startsWith("/") ? `${SITE}${href}` : href
      return `[${l}](${decode(abs)})`
    })
    const t = text(inner)
    if (!t || seen.has(tag + t)) continue
    seen.add(tag + t)
    if (tag[0] === "h") out.push(`${"#".repeat(Math.min(6, Number(tag[1]) + 1))} ${t}`)
    else if (tag === "li") out.push(`- ${t}`)
    else if (tag === "blockquote") out.push(`> ${t}`)
    else out.push(t)
  }

  const head = [`# ${title || url}`, description && `> ${description}`, `Source: ${url}`].filter(Boolean).join("\n\n")
  return `${head}\n\n${out.join("\n\n")}\n\nMore about DEVSA for AI agents: ${SITE}/llms.txt\n`
}
