# next-devsa

Next.js 16 App Router site for DEVSA, San Antonio's tech community hub. Firestore + Firebase Auth, deployed on Vercel.

## Verification

`pnpm build` is the real gate — there is no broad test suite (one Vitest file, `pnpm test:feed`).

`pnpm lint` currently exits 1 on ~15 pre-existing errors (unescaped entities, setState-in-effect, impure calls during render). A non-zero exit does not mean you broke something — compare against the errors already on `main` before assuming your change caused one.

Deleting or renaming an API route poisons the Turbopack route-type cache: the build fails with `Cannot find module '../../../app/api/<deleted>/route.js'` from `.next/dev/types/validator.ts`. Fix with `rm -rf .next` and rebuild.

## Firestore

Firestore is the source of truth for **communities, partners and events**, and nothing shadows it. Add or delete one in the admin and every surface follows.

**Sponsors** (paid; partners give in kind) live in Firestore too, in `sponsors`, managed from the admin's Sponsors tab (2026-12-09). `lib/sponsor-levels.ts` defines the levels and what "active" means (today between `startDate` and `endDate`, San Antonio time); `lib/sponsors.ts` reads them on the server, `/api/sponsors` on the client. Every sponsor credit the 2027 levels promise reads this one list. A founding sponsor stays on the founding list after its dates end: the sponsor page promises "listed for good". Only admins see the Sponsors tab or the whole list: the public `GET /api/sponsors` returns just what the site shows (sponsors paying today, and founding sponsors whose dates have begun), so a deal entered before its start date stays private until that day. Even so, only public facts go in the collection, never contacts or amounts.

This used to say `data/` held a static fallback and that adding a record meant writing to both places. That is no longer true, and while it was, it was not really a fallback:

- **Communities** migrated first. `data/communities.ts` is now a `TechCommunity` type and a small `COMMUNITY_LOGOS` array that seeds one dropdown — no records.
- **Partners** migrated after a partner deleted in the admin kept rendering on the homepage, on Building Together and on its own URL. Every surface imported `data/partners.ts` at module scope and none of them called `/api/partners`, so the static list was the primary and Firestore was the copy nobody read. The two had drifted to eleven records against ten. That file is gone; read partners through `lib/partners.ts` on the server or `/api/partners` on the client.

The lesson worth keeping: a "fallback" that is consulted unconditionally is not a fallback, it is a second source of truth, and it will drift. If you add one, make it fire only on error.

`/api/admin/migrate` is gone. It used to seed Firestore from the static files, which meant running a migration would resurrect a partner an admin had deliberately deleted; once both halves were no-ops it was deleted, with its button, on 2026-11-01. `/api/admin/setup`, the first-admin bootstrap, went the same day: see the README for making the first admin by hand.

## Real time is the contract for admin changes

Adds, edits and deletes in the admin must show on the public site immediately. Every client-facing surface honors this by reading its data at request time:

- the homepage wall, `/buildingtogether`, the calendar list and the event pages all fetch `/api/communities`, `/api/partners` or `/api/events` client-side — always live
- `/buildingtogether/[slug]` and `/events/[slug]` render per request, with **no** `generateStaticParams` and no `revalidate`

Since 2026-12-08 "live" means **cached until a write clears it**, not read per request. `lib/public-data.ts` holds the published events, communities, partners and sponsors in tagged `unstable_cache` entries; `/api/events` (public reads), `/api/communities`, `/api/partners`, `listCommunities`, `listPartners`, the homepage, the group pages and the sitemap all read from it. `logActivity` expires the matching tag (`revalidateTag(tag, { expire: 0 })`, so no stale copy is served) for every event, community, partner and sponsor change; writes that don't log (reorders, the event audit fix, notify, the organizer handoff) call `refreshPublic()` themselves. **A new route that writes one of the four must log or call `refreshPublic()`**, or the site will show the old record for up to an hour (the backstop). Why: the December homepage server render took one view to ~550 document reads and daily reads from ~185k to 600k, on a named database with a $5 budget. The admin's `includeAll` read stays live.

`/buildingtogether/[slug]` was briefly prerendered with `dynamicParams = false`. That bought a correct 404 status, and cost a deploy before any newly added partner or community had a page — `generateStaticParams` only runs at build time. The trade was wrong for admin-managed content and was reverted. **Do not reintroduce it.** If prerendering is ever wanted back, it needs a deploy webhook on admin writes first.

## Unknown slugs answer 200, and are noindexed

`notFound()` fires after the response has begun streaming, so it cannot take back a status header already sent. `/buildingtogether/<unknown>` and `/events/<unknown>` therefore render the not-found page with a **200**. Things that were tried and do not change it: adding `app/not-found.tsx` (it improves the page, not the status), and removing `generateStaticParams` to make the route fully dynamic. Only `dynamicParams = false` produces a real 404, by moving the decision to the router — and that is the option ruled out above.

The exposure was search engines indexing soft 404s, so `generateMetadata` on both routes returns `robots: { index: false, follow: false }` for slugs that resolve to nothing. Crawlers drop them; the status stays imperfect. If you touch either `generateMetadata`, keep that branch.

## Bot protection

Public unauthenticated POST endpoints are protected by Vercel BotID. Two files must agree:

- `instrumentation-client.ts` lists the protected paths — this is what attaches classification headers
- the route calls `checkBotId()` and returns 403 when `isBot`

A route that calls `checkBotId()` without a matching entry in `instrumentation-client.ts` fails closed and rejects real users. Adding a new public form means editing both.

`checkBotId()` always returns `isBot: false` in local dev. In production it blocks `curl` and direct navigation by design — test protected routes with a `fetch` from a page in the app, not from a terminal.

## Removed: the bounty board and the Discord digests

`/bounties` and everything under it is gone — pages, API routes, `components/jobs/`, `components/bounties/`, the account layer (`/api/auth/verify`, `/api/messages`, `/api/notifications`, `lib/auth-middleware.ts`), Stripe Connect payouts, and the job/bounty types in `lib/firebase-admin.ts`. `/jobs` and `/bounties` now 404; the old redirects went with them.

The three Discord digest crons went too, and with them all of `lib/discord.ts` and the `rss-parser` dependency.

**`/api/events/weekly-digest` has since been restored** — it posts the week's calendar to the DEVSA Discord's #community-calendar every Monday at 15:00 UTC, with the "This week" graphic from `/api/og/week/social` uploaded as the card's image (rendered by calling that route's handler; if it fails to render, the card posts without it). `?dry=1` returns the graphic's URL to check before Monday. `lib/discord.ts` came back with only the events sender in it; the jobs, news and YouTube webhooks did not, and `/api/news-digest` and `/api/youtube-digest` remain gone along with `rss-parser`. `vercel.json` carries three crons: that one; `/api/events/reminders` daily at 15:00 UTC, the day-before "see you tomorrow" email to everyone who RSVP'd on devsa.community (each RSVP stamped `remindedAt` so it sends once; `?dry=1` lists without sending; skipped for any event whose organizers used "Message attendees", since that email already carries the details and add-to-calendar links — `remindersSuppressed` in `lib/event-messages.ts`); and `/api/discord/prompts` at 17:00 UTC on weekdays — a question of the day or a poll in #vibe-chat, Build-and-tell Friday in #build-and-tell, with seasonal banks for New Year, Fiesta, Halloween and Día de los Muertos, Thanksgiving and the holidays (`lib/discord-prompts.ts`). It needs `DISCORD_VIBE_WEBHOOK_URL` and `DISCORD_BUILD_WEBHOOK_URL`, and fails soft the same way. The posts ping no one — deliberately not @here. (`/api/shop/reconcile` went with the shop.)

It needs `DISCORD_EVENTS_WEBHOOK_URL`, which was deleted from Vercel when the crons were removed and has to be set again. Missing, the digest fails soft: the cron returns `success: true` having posted nothing.

**Their thirteen Firestore collections still hold 2,444 documents.** Nothing reads them, but the data is there — including 12 `job_board_users`, real accounts whose owners can no longer sign in. See the `COLLECTIONS` comment in `lib/firebase-admin.ts` for the counts and what is safe to clear.

## Removed: the shop

`/shop`, its product and checkout pages, `/api/shop/*`, the Printify integration (`lib/printify.ts`, `lib/shop-fulfillment.ts`), the cart that wrapped every page in the root layout, the shop OG cards, the order-confirmation email and the daily reconcile cron all went on 2026-10-12. `/shop` and `/shop/*` 301 to `/buildingtogether#donate`.

Why: one order through the site in seven months, and that one was never produced. Stripe pays DEVSA and Printify charges its own wallet, and nothing connects the two, so every sale needed someone to front the print cost; the June order's charge failed, Printify did not retry, and it sat on hold for four months until it was refunded. At the June 16 prices most items were break-even at best.

The Stripe webhook also sent donation thank-you emails. That handler now lives at `/api/donate/webhook`, and the Stripe endpoint points at `https://www.devsa.community/api/donate/webhook` — the canonical host, because Stripe does not follow redirects (that is what broke the shop's webhook in June 2026).

`PRINTIFY_TOKEN` and `PRINTIFY_SHOP_ID` are dead in Vercel. `STRIPE_WEBHOOK_SECRET` is not — the donation webhook uses it.

## The newsletter sends from the admin

The composer (`components/admin/newsletter-composer.tsx`) lets an admin write, preview the real email, send themselves a test, then send to every active subscriber in `newsletter_subscriptions`. **Its button is held back** from the Newsletter tab until the two variables below are set; a comment in `app/admin/page.tsx` says how to put it back. Firestore stays the only list. Every send carries a postal address and a signed one-click unsubscribe link (CAN-SPAM; `lib/newsletter.ts`), so sending is **locked until two Vercel env vars are set**:

- `NEWSLETTER_SECRET` — signs unsubscribe links. Any long random string. Changing it breaks links already sent.
- `NEWSLETTER_POSTAL_ADDRESS` — DEVSA's mailing address for the footer. A PO box is fine.

Unsubscribe lands on `/newsletter/unsubscribe`, which asks for a click rather than acting on load (mail scanners open every link). Mail apps' one-click unsubscribe POSTs to `/api/newsletter/unsubscribe` directly, so that route deliberately has no BotID. Sends are logged in `newsletter_sends`.

## Every admin change is logged, and deletes can be undone

`lib/activity-log.ts` writes `activity_log` from every route that changes what people see: events, groups, partners, admin access, access requests, RSVP deletes, newsletter sends. A delete keeps the record it removed, and the **Activity** tab (admins only) restores it under its old id. A new write route should call `logActivity` after its write succeeds.

## The server reaches Firebase without a key

Since 2026-11-01 the server authenticates to Google with Workload Identity Federation, not a service-account key. Each Vercel deployment's OIDC token is exchanged for short-lived credentials through the `vercel` pool in GCP project `media-analytics-proxy` (owned by jesseovr@gmail.com), impersonating `devsa-site@…`, an account whose only permission is `roles/datastore.user` conditioned to the `devsa` database. The pool's provider accepts only project `v0-nextdevsa` on the `devsa` team. `lib/firebase-admin.ts` takes this path whenever the four `GCP_*` variables are set, and falls back to `GOOGLE_SERVICE_ACCOUNT_KEY` only when they are not.

Firebase Admin's Firestore accepts only a key or application-default credentials, so in keyless mode `getDb()` builds Firestore directly with the auth client. `devsa-site` has no Firebase Auth admin role; the app only calls `verifyIdToken`, which needs none. The old key's account, `analytics-reader`, owned the whole project's Firestore; DEVSA no longer uses it, both its keys were disabled on 2026-11-01, and no copy of either is in Vercel or `.env.local`. Delete the keys and the account after a quiet week. Vercel Blob is keyless the same way: `@vercel/blob` 2.8+ authenticates with the deployment's OIDC token and `BLOB_STORE_ID`, and `BLOB_READ_WRITE_TOKEN` is gone.

## Firestore uses a NAMED database

`getDb()` opens the `devsa` database, and it is the project's only one. A `(default)` database held a retired CRM's data (`crm_*`, `blog_posts`, a 4-document `events`); the CRM had long since moved to its own Firebase project, and on 2026-11-01 `(default)` was exported to `gs://media-analytics-proxy-crm-archive/default-2026-11-01` (2,368 documents) and deleted.

Any script written against this data must still pass `'devsa'` explicitly. `getFirestore(app)` asks for `(default)`, which now doesn't exist, and before that it connected without erroring and returned zero for every DEVSA collection, which read as "empty" rather than "wrong database". That produced one false all-clear in this repo. The site's account, `devsa-site`, can't reach any other database anyway.

Two things that survived and look like they shouldn't:

- **Stripe** — donations use it (`/api/donate`, thank-you emails from `/api/donate/webhook`). Only Connect went, and later the shop.
- **`CRON_SECRET`** — still guards `/api/events/weekly-digest`.

`STATUS_API_TOKEN` and `DISCORD_BOT_BASE_URL` are now dead. They drove the Discord bot behind the coworking page's live status and its "ping an admin" button; both routes went when the space closed on 19 September 2026. Nothing in the app reads either variable — they can be deleted from Vercel.

The dead Vercel env vars (`DISCORD_JOBS_WEBHOOK_URL`, `DISCORD_EVENTS_WEBHOOK_URL`, `DISCORD_NEWS_WEBHOOK_URL`, `DISCORD_YOUTUBE_WEBHOOK_URL`, `LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_ORG_ID`) have been deleted from the project.

## The coworking space closed

`/coworking-space` still exists, but as a record rather than an offer. The room at Geekdom closed on 19 September 2026 and the page was rewritten in past tense: the hero (which polled Discord for whether an admin was present) and the features section (parking directions, how to get the door opened) were removed, and the volunteer wall and the thanks to Geekdom kept — that credit is the reason the URL still earns its place.

Removed with it: `/api/discord-status`, `/api/coworking-space/ping-admin`, `lib/emails/coworking-inquiry-ops.ts`, and the `CoworkingSpace` JSON-LD, which advertised amenities, opening hours and `isAccessibleForFree` and would have gone on telling crawlers the room could be walked into.

Nothing links to it any more — nav, mobile drawer, footer, and the four in-body links are gone. The homepage hero's secondary button is "Partners & Communities" (`/buildingtogether`), not Donate: Donate is already in the navbar, and two Donate buttons in the same view is one too many. Its sitemap priority dropped from 0.85 to 0.2.

Still open: whether it stays at all, or 301s to `/events`. That was deliberately left until there is traffic data to decide on.

## Naming leftovers

- Canonical host is `www.devsa.community`. Bare `devsa.community` and the legacy `devsanantonio.com` redirect to it, so absolute URLs should use the `www` form.

## Working here

Product judgment for this site — what to lead with, who the audience is — lives in memory, not here. Check it before restructuring pages or CTAs.

Skills in `.claude/skills/` cover recurring procedures (admin dashboard internals, adding an API route, adding an OG image route, adding an event deck under `/slides`) and the **design system** — the type scale, spacing, card shape, the two eyebrow idioms and the measured colour-contrast floors. Load the relevant one instead of pattern-matching from a neighboring file.

`design/` holds DEVSA's design sources outside the site: the >TV clapperboard mark, the house sticker generators, the community network print art, and the logo's prompt helper. The City of San Antonio icons stay off the repo, at `~/Downloads/cosa-icons/SVG`. Start a new social graphic from there; see `design/README.md`.

Pattern-matching from a neighbour is specifically how the design drifts. There is no component library here; every section hardcodes its class strings, so the only thing holding the system together is that people copy the right neighbour. The homepage had six eyebrow definitions and five h2 definitions before `design-system` was written down, because a section built out of `/events` inherited that page's mono idiom onto a marketing page. Read the skill before adding or restyling a section.
