import { emailShell, eyebrow, heading, panel, fields, esc, C } from "./layout"

/**
 * The internal alert for a DreamTech talk (/events/dreamtech): one email to ALERT_EMAIL per submission, so a new
 * talk is seen the day it comes in rather than whenever someone opens the Speakers tab. Reply-to is the speaker.
 * Values come straight from the request; esc() makes them safe to render.
 */
export function getDreamtechTalkSubject(name: string, sessionTitle: string): string {
  return `DreamTech talk: "${sessionTitle}", from ${name}`
}

export function DreamtechTalkInternalEmail(t: {
  name: string
  email: string
  company?: string | null
  sessionTitle: string
  sessionFormat?: string | null
  audienceLevel?: string | null
  week?: string | null
  abstract: string
  bio?: string | null
  link?: string | null
  notes?: string | null
}): string {
  return emailShell({
    title: "DreamTech talk",
    preheader: `${esc(t.sessionTitle)}, from ${esc(t.name)}.`,
    audience: "internal",
    body: `
      ${eyebrow("DreamTech 2027 &middot; call for speakers", C.pink)}
      ${heading(esc(t.sessionTitle))}
      ${fields([
        ["Speaker", esc(t.name)],
        ["Email", `<a href="mailto:${esc(t.email)}" style="color: ${C.text};">${esc(t.email)}</a>`],
        ["With", t.company ? esc(t.company) : null],
        ["Format", t.sessionFormat ? esc(t.sessionFormat) : null],
        ["For", t.audienceLevel ? esc(t.audienceLevel) : null],
        ["Week", t.week ? esc(t.week) : null],
        ["Link", t.link ? esc(t.link) : null],
        ["Notes", t.notes ? esc(t.notes) : null],
      ])}
      ${panel(`<div style="font-size: 15px; color: ${C.text}; line-height: 1.6; white-space: pre-wrap;">${esc(t.abstract)}</div>`, { label: "Abstract" })}
      ${t.bio ? panel(`<div style="font-size: 15px; color: ${C.text}; line-height: 1.6; white-space: pre-wrap;">${esc(t.bio)}</div>`, { label: "Bio" }) : ""}
      <p style="margin: 20px 0 0 0; font-size: 14px; color: ${C.body};">Review it in the admin's Speakers tab, under DreamTech 2027.</p>
    `,
  })
}
