"use client"

import { useEffect, useRef, useState } from "react"
import { AdminCombobox, type AdminComboboxOption } from "@/components/admin/admin-combobox"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DREAMTECH_AUDIENCE,
  DREAMTECH_EITHER_WEEK,
  DREAMTECH_EVENT_ID,
  DREAMTECH_FORMATS,
  DREAMTECH_LABEL,
  DREAMTECH_WEEKS,
} from "@/data/dreamtech/2027"

/**
 * /dreamtech's two forms. Neither adds a backend: each posts to a route the site already runs, so its submissions
 * land where the admins already look and get the emails those routes already send.
 *
 *   Give a talk      /api/call-for-speakers, eventId "dreamtech-2027": the admin's Speakers tab, its review
 *                    controls and decision emails, and the speaker's own confirmation. The preferred week rides in
 *                    `considerFor`, as Access Granted carries its first-timer answer there.
 *   Bring your org   /api/get-involved as a partner "host" inquiry, with the event named, and (unless unticked)
 *                    /api/access-request with via "DreamTech 2027", so a new group's lead becomes its organizer.
 *                    See HostForm.
 *
 * Both routes are BotID-protected and already listed in instrumentation-client.ts, and both refuse DreamTech
 * submissions after the call closes (data/dreamtech/2027.ts); the page stops rendering these forms then too.
 */

const input =
  "w-full rounded-lg border border-white/15 bg-white/6 px-3.5 py-2.5 text-[15px] text-white transition-colors placeholder:text-white/40 focus:border-[#5ab0ea] focus:outline-none focus:ring-2 focus:ring-[#5ab0ea]/30"
const label = "mb-1.5 block text-sm font-semibold text-white"
const hint = "mt-1.5 text-sm text-white/60"

function Chips<T extends string>({ name, options, value, onChange }: { name: string; options: readonly T[]; value: string; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      {options.map((o) => (
        <label
          key={o}
          className={cn(
            // the input is visually hidden, so the chip shows its focus: without this a keyboard user tabbing
            // through the choices could not see where they were
            "cursor-pointer rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#5ab0ea] has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[#14141e]",
            value === o ? "border-transparent bg-white text-[#14141e]" : "border-white/20 text-white/80 hover:border-white/40 hover:text-white",
          )}
        >
          <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="sr-only" />
          {o}
        </label>
      ))}
    </div>
  )
}

const WEEK_OPTIONS = [...DREAMTECH_WEEKS.map((w) => w.label), DREAMTECH_EITHER_WEEK] as const

/**
 * The success card, in the DreamTech page's own voice (2026-12-07): the poster's heavy caps ending in a period, the
 * second line in Empower blue, then what happens next, a nudge to pass the call on with the page's short address,
 * and DreamWeek San Antonio's red/blue/gold along the foot. It scrolls itself into view, since the form above it was
 * taller than the card that replaces it.
 */
const SHARE_URL = "https://www.devsa.community/dreamtech"

function Done({ title, children, share }: { title: [string, string]; children: React.ReactNode; share: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)
  useEffect(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "center" }), [])
  const copy = () => navigator.clipboard?.writeText(SHARE_URL).then(() => setCopied(true)).catch(() => {})
  return (
    <div ref={ref} role="status" className="overflow-hidden rounded-2xl border border-white/15 bg-[#14141e]">
      <div className="p-7 sm:p-10">
        <CheckCircle2 aria-hidden className="h-9 w-9 text-[#5ab0ea]" />
        <p className="mt-6 font-(family-name:--font-montserrat) text-[clamp(2.6rem,6vw,4.25rem)] font-black uppercase leading-[0.88] tracking-[-0.045em] text-white">
          {title[0]}<br /><span className="text-[#5ab0ea]">{title[1]}</span>
        </p>
        <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-white/85">{children}</p>
        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base text-white/80">{share}</p>
          <button
            type="button"
            onClick={copy}
            className="flex-none self-start rounded-lg border-2 border-white/60 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10 sm:self-auto"
          >
            {copied ? "Link copied" : "Copy devsa.community/dreamtech"}
          </button>
        </div>
      </div>
      <div aria-hidden className="flex h-2">
        <i className="flex-1 bg-[#ee3e2e]" />
        <i className="flex-1 bg-[#0076c6]" />
        <i className="flex-1 bg-[#fbb731]" />
      </div>
    </div>
  )
}

function Problem({ message }: { message: string }) {
  return (
    <p role="alert" className="flex items-start gap-2 rounded-lg border border-[#ee3e2e]/40 bg-[#ee3e2e]/10 px-3.5 py-2.5 text-sm text-white">
      <AlertCircle className="mt-0.5 h-4 w-4 flex-none text-[#ff8a7f]" />
      {message}
    </p>
  )
}

/** The optional fields, folded away so the form reads as five fields, not eleven. Native <details>: keyboard and
 *  screen readers get it for free. */
function More({ children }: { children: React.ReactNode }) {
  return (
    <details className="group rounded-lg border border-white/15 bg-white/3 open:bg-transparent">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-white marker:hidden [&::-webkit-details-marker]:hidden">
        Add more details <span className="font-normal text-white/60">(optional)</span>
        <span aria-hidden className="ml-auto text-lg leading-none text-white/70 transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="grid gap-5 border-t border-white/10 px-4 pb-5 pt-5">{children}</div>
    </details>
  )
}

const submit =
  "inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-base font-semibold text-[#14141e] transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"

export function SpeakerForm() {
  const [f, setF] = useState({ name: "", email: "", company: "", link: "", title: "", format: "", level: "", week: "", abstract: "", bio: "", notes: "" })
  const [state, setState] = useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = useState("")
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }))

  async function send(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (!f.name.trim() || !f.email.trim() || !f.title.trim() || !f.abstract.trim()) return setError("Please fill in your name, email, talk title and abstract.")
    setState("sending")
    try {
      const res = await fetch("/api/call-for-speakers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: DREAMTECH_EVENT_ID,
          name: f.name.trim(),
          email: f.email.trim(),
          company: f.company.trim(),
          linkedin: f.link.trim(),
          sessionTitle: f.title.trim(),
          sessionFormat: f.format,
          audienceLevel: f.level,
          considerFor: f.week ? `${DREAMTECH_LABEL}: ${f.week}` : "",
          abstract: f.abstract.trim(),
          bio: f.bio.trim(),
          accommodations: f.notes.trim(),
        }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Something went wrong. Please try again.")
      setState("done")
    } catch (err) {
      setState("idle")
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    }
  }

  if (state === "done")
    return (
      <Done title={["Your talk", "is in."]} share="Know someone with a talk in them? Send them the call.">
        Thanks, {f.name.split(" ")[0]}. A confirmation is on its way to {f.email}, and you&apos;ll hear back by email either way.
      </Done>
    )

  return (
    <form onSubmit={send} className="grid gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="s-name" className={label}>Name</label><input id="s-name" className={input} value={f.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" required maxLength={100} /></div>
        <div><label htmlFor="s-email" className={label}>Email</label><input id="s-email" type="email" className={input} value={f.email} onChange={(e) => set("email")(e.target.value)} autoComplete="email" required maxLength={200} /></div>
      </div>
      <div><label htmlFor="s-title" className={label}>Talk title</label><input id="s-title" className={input} value={f.title} onChange={(e) => set("title")(e.target.value)} required maxLength={140} /></div>
      <div>
        <label htmlFor="s-abstract" className={label}>What it&apos;s about</label>
        <textarea id="s-abstract" rows={4} className={input} value={f.abstract} onChange={(e) => set("abstract")(e.target.value)} required maxLength={2000} />
        <p className={hint}>A few sentences: what people will learn, see or try.</p>
      </div>
      <fieldset><legend className={label}>Which week works</legend><Chips name="week" options={WEEK_OPTIONS} value={f.week} onChange={set("week")} /></fieldset>
      <More>
        <fieldset><legend className={label}>Format</legend><Chips name="format" options={DREAMTECH_FORMATS} value={f.format} onChange={set("format")} /></fieldset>
        <fieldset><legend className={label}>Who it&apos;s for</legend><Chips name="level" options={DREAMTECH_AUDIENCE} value={f.level} onChange={set("level")} /></fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="s-company" className={label}>School, company or group</label><input id="s-company" className={input} value={f.company} onChange={(e) => set("company")(e.target.value)} maxLength={150} /></div>
          <div><label htmlFor="s-link" className={label}>A link to you</label><input id="s-link" className={input} value={f.link} onChange={(e) => set("link")(e.target.value)} placeholder="LinkedIn, GitHub, site" maxLength={300} /></div>
        </div>
        <div><label htmlFor="s-bio" className={label}>A short bio</label><textarea id="s-bio" rows={3} className={input} value={f.bio} onChange={(e) => set("bio")(e.target.value)} maxLength={600} /></div>
        <div><label htmlFor="s-notes" className={label}>Anything we should know</label><input id="s-notes" className={input} value={f.notes} onChange={(e) => set("notes")(e.target.value)} placeholder="First talk, co-speaker, accessibility needs" maxLength={1000} /></div>
      </More>
      {error && <Problem message={error} />}
      <div><button type="submit" className={submit} disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Submit your talk"}</button></div>
    </form>
  )
}

/** Sentinel for "my group isn't listed yet", as on /organizers' access request form. */
const OTHER = "__other__"

/**
 * Bring your org (2026-12-07): the DreamTech host idea and, unless they untick it, an organizer request, in one form.
 * DreamTech is how DEVSA brings new groups in, not just into one week: an approved organizer posts the DreamTech
 * event themselves, and keeps the calendar after January.
 *
 *   the idea        /api/get-involved, a partner "host" inquiry naming DreamTech and the week, as before: the Get
 *                   Involved inbox and its alert. It records every submission, an existing organizer's included.
 *   the organizer   /api/access-request with via "DreamTech 2027": the Access Requests tab, the requester's
 *                   confirmation (the only email they get; get-involved sends them none) and DEVSA's alert. That
 *                   route quietly skips an address that has asked or already has access, so ticking it twice, or
 *                   being an organizer already, does nothing.
 *
 * The group is picked from the directory, as on /organizers, so an approval can attach the account to the right
 * group; a group that isn't listed gives its name, a link and (for a student org) its school instead.
 */
export function HostForm() {
  const [f, setF] = useState({ name: "", email: "", group: "", otherGroup: "", link: "", school: "", role: "", week: "", message: "" })
  const [organizer, setOrganizer] = useState(true)
  const [groups, setGroups] = useState<AdminComboboxOption[]>([])
  const [state, setState] = useState<"idle" | "sending" | "done">("idle")
  const [organizerFiled, setOrganizerFiled] = useState(true)
  const [error, setError] = useState("")
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }))

  // The directory, live, as /organizers reads it (no static fallback: a name that arrives late beats a stale one)
  useEffect(() => {
    let cancelled = false
    const names = (list: unknown): string[] =>
      (Array.isArray(list) ? list : []).map((x) => (x as { name?: string })?.name).filter((n): n is string => typeof n === "string" && n.length > 0)
    Promise.all([
      fetch("/api/communities").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/partners").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([c, p]) => {
      if (cancelled) return
      const communities = names(c?.communities).sort((a, b) => a.localeCompare(b))
      const seen = new Set(communities.map((n) => n.toLowerCase()))
      const partners = names(p?.partners).filter((n) => !seen.has(n.toLowerCase())).sort((a, b) => a.localeCompare(b))
      setGroups([
        ...communities.map((n) => ({ value: n, label: n, group: "Groups on DEVSA" })),
        ...partners.map((n) => ({ value: n, label: n, group: "Partners" })),
        { value: OTHER, label: "My group isn't listed yet", group: "Something else" },
      ])
    })
    return () => { cancelled = true }
  }, [])

  const isNew = f.group === OTHER
  const groupName = (isNew ? f.otherGroup : f.group).trim()

  async function send(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (!f.name.trim() || !f.email.trim() || !groupName || !f.message.trim())
      return setError("Please fill in your name, email, your group and what you'd like to host.")
    if (isNew && !f.link.trim()) return setError("Add a link to your group: its website, Instagram, Discord or Luma page.")
    setState("sending")
    // a student org's school rides with its name, so the inbox reads "ACM · UTSA"
    const organization = isNew && f.school.trim() ? `${groupName} · ${f.school.trim()}` : groupName
    try {
      const res = await fetch("/api/get-involved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: "partner",
          way: "host",
          name: f.name.trim(),
          email: f.email.trim(),
          organization,
          title: f.role.trim(),
          event: f.week ? `${DREAMTECH_LABEL} · ${f.week}` : DREAMTECH_LABEL,
          message: isNew ? `${f.message.trim()}\n\nGroup link: ${f.link.trim()}` : f.message.trim(),
        }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Something went wrong. Please try again.")
    } catch (err) {
      setState("idle")
      return setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    }
    // The idea is in. The organizer request rides after it; if it fails, the idea still counts, and the done message says so.
    if (organizer) {
      const ok = await fetch("/api/access-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name.trim(),
          email: f.email.trim(),
          communityOrg: organization,
          ...(isNew && { groupLink: f.link.trim(), groupAbout: f.message.trim().slice(0, 200) }),
          via: DREAMTECH_LABEL,
        }),
      }).then((r) => r.ok).catch(() => false)
      setOrganizerFiled(ok)
    }
    setState("done")
  }

  if (state === "done")
    return (
      <Done title={[groupName.length > 18 ? "Your org" : groupName, "is in."]} share="Know another group that should be in the room? Send them the call.">
        Thanks, {f.name.split(" ")[0]}. We&apos;ll reach out to {f.email} about bringing {groupName} to DreamTech.
        {organizer && organizerFiled && " Your organizer request is in too: watch for that email, and once you're approved you can post your DreamTech event yourself."}
        {organizer && !organizerFiled && (
          <> Your organizer request didn&apos;t go through; you can send it from <a href="/organizers" className="font-semibold text-white underline underline-offset-4">the organizers page</a>.</>
        )}
      </Done>
    )

  return (
    <form onSubmit={send} className="grid gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="h-name" className={label}>Name</label><input id="h-name" className={input} value={f.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" required maxLength={100} /></div>
        <div><label htmlFor="h-email" className={label}>Email</label><input id="h-email" type="email" className={input} value={f.email} onChange={(e) => set("email")(e.target.value)} autoComplete="email" required maxLength={200} /></div>
        <div>
          <span id="h-group-label" className={label}>Your group</span>
          <AdminCombobox ariaLabelledby="h-group-label" options={groups} value={f.group} onChange={set("group")} placeholder="Find your group, or add yours" />
        </div>
        <div><label htmlFor="h-role" className={label}>Your role <span className="font-normal text-white/60">(optional)</span></label><input id="h-role" className={input} value={f.role} onChange={(e) => set("role")(e.target.value)} placeholder="President, organizer, lead" maxLength={120} /></div>
      </div>

      {/* a group the directory doesn't have yet: its name, where to find it, and its school if it's a student org */}
      {isNew && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="h-other" className={label}>Group name</label><input id="h-other" className={input} value={f.otherGroup} onChange={(e) => set("otherGroup")(e.target.value)} required maxLength={120} /></div>
          <div><label htmlFor="h-school" className={label}>School <span className="font-normal text-white/60">(for a student org)</span></label><input id="h-school" className={input} value={f.school} onChange={(e) => set("school")(e.target.value)} placeholder="UTSA, St. Mary's, Alamo Colleges" maxLength={80} /></div>
          <div className="sm:col-span-2"><label htmlFor="h-link" className={label}>Link to your group</label><input id="h-link" className={input} inputMode="url" value={f.link} onChange={(e) => set("link")(e.target.value)} placeholder="Website, Instagram, Discord or Luma" required maxLength={300} /></div>
        </div>
      )}

      <div>
        <label htmlFor="h-message" className={label}>What you&apos;d like to host</label>
        <textarea id="h-message" rows={4} className={input} value={f.message} onChange={(e) => set("message")(e.target.value)} required maxLength={3000} />
        <p className={hint}>A workshop, a build night, a panel, a demo day: what it is, roughly how many people, and what you&apos;d need.</p>
      </div>
      <fieldset><legend className={label}>Which week works</legend><Chips name="host-week" options={WEEK_OPTIONS} value={f.week} onChange={set("week")} /></fieldset>

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/15 bg-white/4 p-4">
        <input type="checkbox" checked={organizer} onChange={(e) => setOrganizer(e.target.checked)} className="mt-1 h-4 w-4 flex-none accent-[#5ab0ea]" />
        <span className="text-[15px] leading-relaxed text-white">
          <span className="font-semibold">Make me an organizer for my group on DEVSA.</span>{" "}
          <span className="text-white/70">Post your DreamTech event and see its RSVPs yourself, then keep your group on the community calendar after January. Free; a DEVSA admin approves it.</span>
        </span>
      </label>

      {error && <Problem message={error} />}
      <div><button type="submit" className={submit} disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send your event"}</button></div>
    </form>
  )
}
