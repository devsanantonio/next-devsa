"use client"

import { useState } from "react"
import { Edit, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react"
import {
  TabHeader,
  DataTable,
  Th,
  Tr,
  Td,
  PrimaryCell,
  Pill,
  RowAction,
  RowActions,
  EmptyState,
} from "@/components/admin/data-table"
import { SlideDrawer } from "@/components/admin/slide-drawer"
import { AdminCombobox } from "@/components/admin/admin-combobox"
import {
  LEVEL_LIMITS,
  SPONSOR_LEVELS,
  isEventLevel,
  overlaps,
  sponsorLevel,
  todayInSanAntonio,
  type SponsorLevel,
  type SponsorRecord,
} from "@/lib/sponsor-levels"

/**
 * Sponsors: the companies paying for a 2027 level, and the one list every sponsor credit on the site reads (the
 * founding footer and list, the supporters list, the calendar's "Supported by", an event's "Presented by", the
 * conference thank-you screen). Admins only. Built December 2026, before the first sale, so each credit has a
 * source to read the day someone signs.
 *
 * Partners stay in their own tab: they give in kind, sponsors pay, and the two are never mixed in a credit.
 *
 * Only public facts go here (name, logo, website, level, dates), because /api/sponsors returns the collection whole.
 * Contacts, amounts and invoices live elsewhere.
 */

export type SponsorRow = SponsorRecord & { active?: boolean }

type EventOption = { id: string; title: string; date: string }

const field =
  "w-full rounded-xl border border-neutral-700 bg-neutral-800 py-3 px-4 text-white placeholder:text-neutral-500 focus:border-[#ef426f] focus:outline-none focus:ring-2 focus:ring-[#ef426f]/20"
const label = "block text-sm font-semibold text-neutral-300 mb-2"

/** "Jan 1, 2027" from YYYY-MM-DD, read as a calendar date, not shifted by a time zone. */
function day(v: string) {
  const [y, m, d] = v.split("-").map(Number)
  if (!y || !m || !d) return v || "—"
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
}

function status(s: SponsorRecord, today: string): { tone: "green" | "blue" | "neutral"; text: string } {
  if (today < s.startDate) return { tone: "blue", text: "Starts later" }
  if (today > s.endDate) return { tone: "neutral", text: s.level === "founding" ? "Ended · still on the founding list" : "Ended" }
  return { tone: "green", text: "Paying" }
}

/** A year-round level defaults to the calendar year it starts in. */
function yearDates(year: number) {
  return { startDate: `${year}-01-01`, endDate: `${year}-12-31` }
}

const blank = (): SponsorRecord => ({
  id: "",
  name: "",
  logo: "",
  website: "",
  level: "supporter",
  ...yearDates(Math.max(2027, Number(todayInSanAntonio().slice(0, 4)))),
  eventId: null,
})

export function SponsorsTab({
  sponsors,
  events,
  adminFetch,
  onChanged,
  onError,
  onSuccess,
}: {
  sponsors: SponsorRow[]
  /** For an event level: the event it presents. */
  events: EventOption[]
  adminFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
  onChanged: () => Promise<void> | void
  onError: (message: string) => void
  onSuccess: (message: string) => void
}) {
  const today = todayInSanAntonio()
  const [form, setForm] = useState<SponsorRecord | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  const paying = sponsors.filter((s) => s.startDate <= today && today <= s.endDate)
  const foundingNow = paying.filter((s) => s.level === "founding").length
  const calendarNow = paying.find((s) => s.level === "calendar")

  const open = (s: SponsorRecord | null) => {
    setIsNew(!s)
    setForm(s ? { ...s, website: s.website ?? "" } : blank())
  }
  const close = () => setForm(null)

  /** What the form's level and dates would collide with, said before saving rather than after. */
  const clash = (() => {
    if (!form) return null
    const limit = LEVEL_LIMITS[form.level]
    if (!limit || !form.startDate || !form.endDate) return null
    const sharing = sponsors.filter((o) => o.id !== form.id && o.level === form.level && overlaps(o, form))
    if (sharing.length < limit) return null
    return limit === 1
      ? `${sharing[0].name} is already the ${sponsorLevel(form.level).label.toLowerCase()} for these dates.`
      : `All ${limit} founding places are taken for these dates.`
  })()

  const upload = async (file: File) => {
    if (!form) return
    setUploading(true)
    try {
      const data = new FormData()
      data.append("file", file)
      // An empty id still takes the sponsor path; the blob lands as sponsors/new-<time>.
      data.append("sponsorId", form.id)
      const res = await adminFetch("/api/upload", { method: "POST", body: data })
      const json = await res.json()
      if (res.ok) setForm((f) => (f ? { ...f, logo: json.url } : f))
      else onError(json.error || "Failed to upload logo")
    } catch {
      onError("Failed to upload logo")
    } finally {
      setUploading(false)
    }
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form) return
    setSaving(true)
    try {
      const res = await adminFetch("/api/sponsors", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, eventId: isEventLevel(form.level) ? form.eventId || null : null }),
      })
      const json = await res.json()
      if (!res.ok) return onError(json.error || "Failed to save sponsor")
      onSuccess(isNew ? `${form.name} added` : `${form.name} saved`)
      close()
      await onChanged()
    } catch {
      onError("Failed to save sponsor")
    } finally {
      setSaving(false)
    }
  }

  const remove = async (s: SponsorRecord) => {
    const founding = s.level === "founding" ? " It also leaves the founding list, which is meant to keep them for good." : ""
    if (!confirm(`Delete ${s.name}? Their credits come off the site at once.${founding} You can restore it from the Activity tab.`)) return
    setDeleting(s.id)
    try {
      const res = await adminFetch("/api/sponsors", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: s.id }),
      })
      const json = await res.json()
      if (!res.ok) return onError(json.error || "Failed to delete sponsor")
      onSuccess(`${s.name} deleted`)
      await onChanged()
    } catch {
      onError("Failed to delete sponsor")
    } finally {
      setDeleting(null)
    }
  }

  const eventTitle = (id?: string | null) => (id ? events.find((e) => e.id === id)?.title ?? id : null)
  // Upcoming events first, then the rest, newest first: an event level is usually bought for one still ahead.
  const eventOptions = [...events].sort((a, b) => {
    const ua = a.date >= today, ub = b.date >= today
    return ua !== ub ? (ua ? -1 : 1) : ua ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
  })

  return (
    <div>
      <TabHeader
        title="Sponsors"
        summary={
          <>
            {paying.length} paying today · Founding {foundingNow} of {LEVEL_LIMITS.founding} · Calendar{" "}
            {calendarNow ? calendarNow.name : "open"}
          </>
        }
        actions={
          <button
            onClick={() => open(null)}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#ef426f] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d63760] sm:px-5"
          >
            <Plus className="h-4 w-4" />
            Add sponsor
          </button>
        }
      />

      {sponsors.length === 0 ? (
        <EmptyState>
          No sponsors yet. When a company pays for a 2027 level, add it here: its credits on the site read from this list,
          and appear the moment it&apos;s saved.
        </EmptyState>
      ) : (
        <DataTable minWidth="min-w-[52rem]">
          <thead>
            <tr>
              <Th>Sponsor</Th>
              <Th>Level</Th>
              <Th>Runs</Th>
              <Th>Status</Th>
              <Th align="right"><span className="sr-only">Actions</span></Th>
            </tr>
          </thead>
          <tbody>
            {sponsors.map((s) => {
              const st = status(s, today)
              return (
                <Tr key={s.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-800 bg-white/5">
                        {s.logo && <img src={s.logo} alt="" className="h-full w-full object-contain p-1" />}
                      </div>
                      <PrimaryCell
                        title={s.name}
                        sub={
                          s.website ? (
                            <a href={s.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                              {s.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            s.id
                          )
                        }
                      />
                    </div>
                  </Td>
                  <Td>
                    <div>{sponsorLevel(s.level).label}</div>
                    {eventTitle(s.eventId) && <div className="mt-0.5 text-[13px] text-neutral-400">{eventTitle(s.eventId)}</div>}
                  </Td>
                  <Td className="whitespace-nowrap tabular-nums">
                    {day(s.startDate)} – {day(s.endDate)}
                  </Td>
                  <Td><Pill tone={st.tone}>{st.text}</Pill></Td>
                  <Td align="right">
                    <RowActions>
                      <RowAction icon={<Edit className="h-3.5 w-3.5" />} onClick={() => open(s)}>Edit</RowAction>
                      <RowAction
                        tone="danger"
                        icon={deleting === s.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        disabled={deleting === s.id}
                        onClick={() => remove(s)}
                      >
                        Delete
                      </RowAction>
                    </RowActions>
                  </Td>
                </Tr>
              )
            })}
          </tbody>
        </DataTable>
      )}

      <SlideDrawer
        open={!!form}
        onClose={close}
        title={isNew ? "Add sponsor" : "Edit sponsor"}
        subtitle="A company paying for a 2027 level. Its credits on the site update as soon as you save."
      >
        {form && (
          <form onSubmit={save} className="space-y-5">
            {isNew ? (
              <div>
                <label className={label} htmlFor="sp-id">Sponsor ID *</label>
                <input
                  id="sp-id"
                  required
                  value={form.id}
                  onChange={(e) => setForm({ ...form, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") })}
                  placeholder="acme-cloud"
                  className={field}
                />
                <p className="mt-2 text-xs text-neutral-400">Lowercase and hyphenated. It&apos;s permanent.</p>
              </div>
            ) : (
              <div>
                <p className={label}>Sponsor ID</p>
                <div className="w-full rounded-xl border border-neutral-700 bg-neutral-800/60 py-3 px-4 text-sm text-neutral-400">{form.id}</div>
              </div>
            )}

            <div>
              <label className={label} htmlFor="sp-name">Name *</label>
              <input id="sp-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Acme Cloud" className={field} />
              <p className="mt-2 text-xs text-neutral-400">As the company writes it. This is the name in every credit.</p>
            </div>

            <div>
              <label className={label} htmlFor="sp-logo">Logo *</label>
              <div className="relative mb-2">
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) upload(file)
                  }}
                  className="w-full rounded-xl border border-neutral-700 bg-neutral-800 py-3 px-4 text-white file:mr-4 file:rounded-md file:border-0 file:bg-[#ef426f] file:px-3 file:py-1 file:text-sm file:text-white"
                />
                {uploading && <Loader2 className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-[#ef426f]" />}
              </div>
              {form.logo && (
                <div className="mb-2 flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-800/40 p-2">
                  <img src={form.logo} alt="" className="h-8 w-8 object-contain" />
                  <span className="truncate text-xs text-neutral-400">{form.logo}</span>
                </div>
              )}
              <input id="sp-logo" type="url" required value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} placeholder="https://…/logo.svg" className={field} />
              <p className="mt-2 text-xs text-neutral-400">The version for a dark background: credits sit on the site&apos;s black.</p>
            </div>

            <div>
              <label className={label} htmlFor="sp-web">Website</label>
              <input id="sp-web" type="url" value={form.website ?? ""} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://…" className={field} />
            </div>

            <div>
              <p id="sp-level-label" className={label}>Level *</p>
              <AdminCombobox
                floating
                ariaLabelledby="sp-level-label"
                buttonClassName="rounded-xl py-3 px-4"
                options={SPONSOR_LEVELS.map((l) => ({
                  value: l.id,
                  label: l.label,
                  group: l.span === "year" ? "All year" : "One event",
                }))}
                value={form.level}
                onChange={(v) => {
                  const level = v as SponsorLevel
                  setForm({ ...form, level, eventId: isEventLevel(level) ? form.eventId : null })
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label} htmlFor="sp-start">Starts *</label>
                <input id="sp-start" type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={field} />
              </div>
              <div>
                <label className={label} htmlFor="sp-end">Ends *</label>
                <input id="sp-end" type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className={field} />
              </div>
              <p className="col-span-2 -mt-1 text-xs text-neutral-400">
                {isEventLevel(form.level)
                  ? "From when it's announced to a few weeks after the event, while the recap and the video go out."
                  : "The year it covers. Credits show only between these dates"}
                {form.level === "founding" ? ", but a founding sponsor stays on the founding list after it ends." : isEventLevel(form.level) ? "" : "."}
              </p>
            </div>

            {isEventLevel(form.level) && (
              <div>
                <p id="sp-event-label" className={label}>Event</p>
                <AdminCombobox
                  floating
                ariaLabelledby="sp-event-label"
                  buttonClassName="rounded-xl py-3 px-4"
                  placeholder="Not on the calendar yet"
                  options={[
                    { value: "", label: "Not on the calendar yet" },
                    ...eventOptions.map((ev) => ({
                      value: ev.id,
                      label: `${ev.title} · ${day(ev.date)}`,
                      group: ev.date >= today ? "Upcoming" : "Past",
                    })),
                  ]}
                  value={form.eventId ?? ""}
                  onChange={(v) => setForm({ ...form, eventId: v || null })}
                />
                <p className="mt-2 text-xs text-neutral-400">The event it presents. Pick it once the event is on the calendar.</p>
              </div>
            )}

            {clash && <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">{clash}</p>}

            <div className="flex gap-3 pt-4">
              <button type="button" onClick={close} className="flex-1 rounded-xl border border-neutral-700 px-4 py-3 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading || !!clash}
                className="flex-1 rounded-xl bg-[#ef426f] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d63760] disabled:opacity-50"
              >
                {saving ? <><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />Saving…</> : isNew ? "Add sponsor" : "Save"}
              </button>
            </div>
          </form>
        )}
      </SlideDrawer>
    </div>
  )
}
