"use client"

import { useEffect, useState } from "react"
import { Edit, Plus, Trash2, UserRound } from "lucide-react"
import {
  TabHeader,
  DataTable,
  Th,
  Tr,
  Td,
  PrimaryCell,
  Pill,
  DateCell,
  RowAction,
  RowActions,
  EmptyState,
} from "@/components/admin/data-table"
import { SlideDrawer } from "@/components/admin/slide-drawer"
import { GroupPicker } from "@/components/admin/group-picker"
import { isProtectedAdmin } from "@/lib/protected-admins"
import { AdminCombobox } from "@/components/admin/admin-combobox"

/**
 * Manage Admins: everyone with access, how recently they used it, and the
 * drawer that adds or edits one. Admins and super admins only. Moved out of
 * app/admin/page.tsx in 2026-10 with its state and handlers, which nothing
 * else on the page used.
 *
 * Sorted by last sign-in, most recent first, so whoever has drifted away
 * collects at the bottom, where you look before removing access. Sign-ins were
 * first recorded on 2026-10-12, when the portal moved to Firebase sign-in; no
 * record exists before that, so an empty value means "not since then", not
 * "never".
 *
 * "Profile" fills in someone's name, role and directory listing for them: most
 * organizers never opened their own profile, so they had no name and weren't in the
 * organizer directory. A missing name is suggested from their access request. Same
 * rules as Edit (the server checks them again), and every save is in the Activity tab.
 */

export interface AdminRow {
  id: string
  email: string
  role: string
  communityId?: string
  approvedAt: string
  lastLoginAt?: string | null
  organizerOf?: string[] | null
  firstName?: string
  lastName?: string
  title?: string | null
  contactEmail?: string | null
  linkedin?: string | null
  gradTerm?: string | null
  inDirectory?: boolean
}

const sortBySignIn = (list: AdminRow[]) =>
  [...list].sort(
    (a, b) =>
      String(b.lastLoginAt ?? "").localeCompare(String(a.lastLoginAt ?? "")) ||
      String(b.approvedAt ?? "").localeCompare(String(a.approvedAt ?? ""))
  )

const field =
  "w-full rounded-xl border border-neutral-700 bg-neutral-800 py-3 px-4 text-white placeholder:text-neutral-500 focus:border-[#ef426f] focus:outline-none focus:ring-2 focus:ring-[#ef426f]/20"

export function AdminsTab({
  admins,
  autoOpen = false,
  onAutoOpened,
  communities,
  myEmail,
  adminFetch,
  onChanged,
  onError,
  requestNames = {},
}: {
  admins: AdminRow[]
  /** Open with the add form showing: the Overview's "Add an organizer". */
  autoOpen?: boolean
  /** Called once the form has opened, so a later visit to the tab doesn't open it again. */
  onAutoOpened?: () => void
  communities: { id: string; name: string }[]
  myEmail: string
  adminFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
  /** Re-read the dashboard's data after a change. */
  onChanged: () => Promise<void> | void
  onError: (message: string) => void
  /** email -> the name they gave on their access request, to suggest when a profile has none */
  requestNames?: Record<string, string>
}) {
  const [open, setOpen] = useState(autoOpen)
  useEffect(() => {
    if (autoOpen) onAutoOpened?.()
  }, [autoOpen, onAutoOpened])
  const [editing, setEditing] = useState<AdminRow | null>(null)
  const [email, setEmail] = useState("")
  // Set by opening the form, never chosen: adding someone always makes an organizer.
  // An account that is already an admin opens as one, for its groups, and only the
  // site's owner gets that far (the server enforces both; lib/admin-roles.ts).
  const [role, setRole] = useState<"admin" | "organizer">("organizer")
  const owner = isProtectedAdmin(myEmail)
  const canChange = (admin: AdminRow) => !isProtectedAdmin(admin.email) && (admin.role === "organizer" || owner)
  const [communityId, setCommunityId] = useState("")
  const [groups, setGroups] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const nameOf = (id: string) => communities.find((c) => c.id === id)?.name || id

  // The profile drawer: someone else's name, role and directory listing
  const [profileFor, setProfileFor] = useState<AdminRow | null>(null)
  const [pf, setPf] = useState({ firstName: "", lastName: "", title: "", contactEmail: "", linkedin: "", inDirectory: true })
  const [savingProfile, setSavingProfile] = useState(false)
  const nameOfPerson = (a: AdminRow) => [a.firstName, a.lastName].filter(Boolean).join(" ").trim()
  const startProfile = (admin: AdminRow) => {
    let firstName = admin.firstName || "", lastName = admin.lastName || ""
    if (!firstName && !lastName && requestNames[admin.email]) {
      const [f, ...rest] = requestNames[admin.email].trim().split(/\s+/)
      firstName = f; lastName = rest.join(" ")
    }
    setPf({ firstName, lastName, title: admin.title || "", contactEmail: admin.contactEmail || "", linkedin: admin.linkedin || "", inDirectory: admin.inDirectory !== false })
    setProfileFor(admin)
  }
  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profileFor) return
    setSavingProfile(true)
    try {
      const res = await adminFetch("/api/admin/auth", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetEmail: profileFor.email, ...pf }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        onError(data.error || "Couldn't save the profile")
        return
      }
      setProfileFor(null)
      await onChanged()
    } catch {
      onError("Couldn't save the profile")
    } finally {
      setSavingProfile(false)
    }
  }

  const close = () => {
    setOpen(false)
    setEditing(null)
    setEmail("")
    setRole("organizer")
    setCommunityId("")
    setGroups([])
  }

  const startEdit = (admin: AdminRow) => {
    setEditing(admin)
    setEmail(admin.email)
    setRole(admin.role === "organizer" ? "organizer" : "admin")
    setCommunityId(admin.communityId || "")
    setGroups(admin.organizerOf ?? [])
    setOpen(true)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (role === "organizer" && !communityId) {
      onError("Choose the group they'll organize")
      return
    }
    setSaving(true)
    try {
      const res = await adminFetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: editing ? editing.email : email,
          role,
          communityId: role === "organizer" ? communityId || null : null,
          ...(role === "admin" ? { organizerOf: groups } : {}),
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        onError(data.error || "Failed to save admin")
        return
      }
      close()
      await onChanged()
    } catch {
      onError("Failed to save admin")
    } finally {
      setSaving(false)
    }
  }

  const remove = async (target: string) => {
    if (!confirm(`Remove admin access for ${target}?`)) return
    try {
      const res = await adminFetch("/api/admin/auth", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        onError(data.error || "Failed to remove admin")
        return
      }
      await onChanged()
    } catch {
      onError("Failed to remove admin")
    }
  }

  return (
    <div>
      <TabHeader
        title="Manage Admins"
        summary={`${admins.filter((a) => a.role !== "organizer").length} admins · ${admins.filter((a) => a.role === "organizer").length} organizers`}
        actions={
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#ef426f] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d63760]"
          >
            <Plus className="h-4 w-4" />
            Add organizer
          </button>
        }
      />

      {admins.length === 0 ? (
        <EmptyState>No approved admins yet.</EmptyState>
      ) : (
        <DataTable>
          <thead>
            <tr>
              <Th>Person</Th>
              <Th>Role</Th>
              <Th>Group</Th>
              <Th>Approved</Th>
              <Th>Last sign-in</Th>
              <Th align="right"><span className="sr-only">Actions</span></Th>
            </tr>
          </thead>
          <tbody>
            {sortBySignIn(admins).map((admin) => (
              <Tr key={admin.id}>
                <Td>
                  <PrimaryCell
                    title={nameOfPerson(admin) || admin.email}
                    sub={[nameOfPerson(admin) ? admin.email : null, isProtectedAdmin(admin.email) ? "Site owner · can't be removed" : admin.email === myEmail ? "You" : null, admin.inDirectory ? null : "Not in the directory"].filter(Boolean).join(" · ") || undefined}
                  />
                </Td>
                <Td>
                  <Pill tone={admin.role === "organizer" ? "blue" : "violet"}>
                    {admin.role === "organizer" ? "Organizer" : "Admin"}
                  </Pill>
                </Td>
                <Td>
                  {admin.role === "organizer" ? (
                    admin.communityId ? nameOf(admin.communityId) : <span className="text-amber-300">None assigned</span>
                  ) : (
                    <>
                      <span className="text-neutral-400">All</span>
                      {/* An admin's own groups: where their organizer views come from. */}
                      {[admin.communityId, ...(admin.organizerOf ?? [])].filter(Boolean).length > 0 && (
                        <span className="mt-0.5 block text-[13px] text-neutral-300">
                          Runs {[...new Set([admin.communityId, ...(admin.organizerOf ?? [])].filter((id): id is string => !!id))].map(nameOf).join(", ")}
                        </span>
                      )}
                    </>
                  )}
                </Td>
                <Td><DateCell value={admin.approvedAt} /></Td>
                {/* Date and time: "did they sign in today" is the question this column answers. */}
                <Td>
                  {admin.lastLoginAt ? (
                    <DateCell value={admin.lastLoginAt} time />
                  ) : (
                    <span className="text-neutral-400" title="Sign-ins have been recorded since Oct 12, 2026. There's no record from before then.">
                      Not since Oct 12
                    </span>
                  )}
                </Td>
                <Td align="right">
                  {/* Never the site's owner; an admin only for the owner; never yourself to remove. */}
                  <RowActions>
                    {canChange(admin) && admin.email !== myEmail && (
                      <RowAction onClick={() => startProfile(admin)} icon={<UserRound className="h-4 w-4" />}>
                        Profile
                      </RowAction>
                    )}
                    {canChange(admin) && (
                      <RowAction onClick={() => startEdit(admin)} icon={<Edit className="h-4 w-4" />}>
                        Edit
                      </RowAction>
                    )}
                    {admin.email !== myEmail && canChange(admin) && (
                      <RowAction tone="danger" onClick={() => remove(admin.email)} icon={<Trash2 className="h-4 w-4" />}>
                        Remove
                      </RowAction>
                    )}
                  </RowActions>
                </Td>
              </Tr>
            ))}
          </tbody>
        </DataTable>
      )}

      <SlideDrawer open={open} onClose={close} title={editing ? (role === "admin" ? "Edit admin" : "Edit organizer") : "Add an organizer"}>
        <form onSubmit={save} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold text-neutral-300">Email Address</label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              disabled={!!editing}
              className={`${field} disabled:cursor-not-allowed disabled:opacity-60`}
            />
            {editing && <p className="mt-2 text-xs text-neutral-400">Email cannot be changed</p>}
          </div>
          {/* No role picker: the portal only grants organizer. */}
          <p className="text-sm text-neutral-400">
            {role === "admin"
              ? "Admin · full access. Only the groups they run can be changed here."
              : "Organizer · can manage their own group's events, RSVPs and speakers."}
          </p>
          {role === "organizer" ? (
            <div>
              <label id="admin-community-label" className="mb-2 block text-sm font-semibold text-neutral-300">Assigned Community *</label>
              {/* Required, which a combobox button can't declare: save() checks it. */}
              <AdminCombobox
                floating
                ariaLabelledby="admin-community-label"
                buttonClassName="rounded-xl py-3 px-4"
                placeholder="Select a community"
                options={communities.map((c) => ({ value: c.id, label: c.name }))}
                value={communityId}
                onChange={setCommunityId}
              />
              <p className="mt-2 text-xs text-neutral-400">Organizers can only create and manage events for their assigned community</p>
            </div>
          ) : (
            <fieldset>
              <legend className="mb-1 block text-sm font-semibold text-neutral-300">Groups they run <span className="font-normal text-neutral-400">(optional)</span></legend>
              <p className="mb-2 text-xs text-neutral-400">Each adds an organizer view to their account menu and lists them with that group in the directory.</p>
              <GroupPicker communities={communities} selected={groups} onChange={setGroups} />
            </fieldset>
          )}
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={close} className="flex-1 rounded-xl border border-neutral-700 px-4 py-3 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 rounded-xl bg-[#ef426f] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d63760] disabled:opacity-50">
              {editing ? "Save Changes" : "Add Admin"}
            </button>
          </div>
        </form>
      </SlideDrawer>

      <SlideDrawer open={!!profileFor} onClose={() => setProfileFor(null)} title="Edit profile">
        {profileFor && (
          <form onSubmit={saveProfile} className="space-y-5">
            <p className="text-sm text-neutral-400">
              For <span className="text-white">{profileFor.email}</span>
              {profileFor.role === "organizer" && profileFor.communityId ? <> · {nameOf(profileFor.communityId)}</> : null}.
              They can change any of this themselves from their own profile.
            </p>
            {!profileFor.firstName && !profileFor.lastName && requestNames[profileFor.email] && (
              <p className="rounded-lg border border-neutral-700 bg-neutral-800/50 px-3 py-2 text-xs text-neutral-300">Name filled in from their access request. Check it before saving.</p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pf-first" className="mb-2 block text-sm font-semibold text-neutral-300">First name</label>
                <input id="pf-first" type="text" maxLength={60} value={pf.firstName} onChange={(e) => setPf({ ...pf, firstName: e.target.value })} className={field} />
              </div>
              <div>
                <label htmlFor="pf-last" className="mb-2 block text-sm font-semibold text-neutral-300">Last name</label>
                <input id="pf-last" type="text" maxLength={60} value={pf.lastName} onChange={(e) => setPf({ ...pf, lastName: e.target.value })} className={field} />
              </div>
            </div>
            <div>
              <label htmlFor="pf-title" className="mb-2 block text-sm font-semibold text-neutral-300">Their role in the group</label>
              <input id="pf-title" type="text" maxLength={60} value={pf.title} onChange={(e) => setPf({ ...pf, title: e.target.value })} placeholder="Organizer, President, Co-lead" className={field} />
            </div>
            <div>
              <label htmlFor="pf-email" className="mb-2 block text-sm font-semibold text-neutral-300">Contact email</label>
              <input id="pf-email" type="email" value={pf.contactEmail} onChange={(e) => setPf({ ...pf, contactEmail: e.target.value })} placeholder={profileFor.email} className={field} />
            </div>
            <div>
              <label htmlFor="pf-linkedin" className="mb-2 block text-sm font-semibold text-neutral-300">LinkedIn</label>
              <input id="pf-linkedin" type="text" inputMode="url" value={pf.linkedin} onChange={(e) => setPf({ ...pf, linkedin: e.target.value })} placeholder="linkedin.com/in/theirname" className={field} />
            </div>
            <label className="flex items-start gap-3 rounded-xl border border-neutral-700 bg-neutral-800/50 p-4">
              <input type="checkbox" checked={pf.inDirectory} onChange={(e) => setPf({ ...pf, inDirectory: e.target.checked })} className="mt-1 h-4 w-4 accent-[#ef426f]" />
              <span>
                <span className="block text-sm font-semibold text-white">Show them in the organizer directory</span>
                <span className="mt-1 block text-xs text-neutral-400">Other organizers in the portal see their name, role, email and LinkedIn. Never on the public site.</span>
              </span>
            </label>
            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => setProfileFor(null)} className="flex-1 rounded-xl border border-neutral-700 px-4 py-3 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800">
                Cancel
              </button>
              <button type="submit" disabled={savingProfile} className="flex-1 rounded-xl bg-[#ef426f] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d63760] disabled:opacity-50">
                Save profile
              </button>
            </div>
          </form>
        )}
      </SlideDrawer>
    </div>
  )
}
