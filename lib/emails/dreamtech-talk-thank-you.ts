import { emailShell, eyebrow, heading, paragraph, panel, rows, list, chips, button, esc, firstNameOf, SITE } from "./layout"
import { DREAMTECH_ADDRESS, DREAMTECH_CLOSES_LABEL, DREAMTECH_LABEL, DREAMTECH_PATH, DREAMTECH_WEEKS } from "@/data/dreamtech/2027"

/**
 * The speaker's confirmation for a DreamTech talk (/events/dreamtech). Talks for dreamtech-2027 used to fall through
 * to the generic SpeakerThankYouEmail, which names no event at all: a speaker who had just answered DreamTech's call
 * got an email that never said DreamTech or DreamWeek San Antonio (Jesse, 2026-12-07).
 *
 * It carries the partnership the way the page does: DreamWeek San Antonio's 2027 logo beside DEVSA's at the top, in
 * place of DEVSA's alone, and their red/blue/gold as the card's top rule. Then the talk as they sent it, DEVSA's
 * DreamTech days and the room, what happens next (only what is true: no time of day, no recording), and the page.
 */

// the two marks, as the page's lockup: DreamWeek San Antonio's from its partner kit, untouched, then DEVSA's alt
// logo (its one-colour cut, as on partner pieces), as a PNG because mail clients don't reliably show SVG
export const DREAMTECH_EMAIL_HEADER = `<table role="presentation" style="border-collapse: collapse;"><tr>
  <td style="padding: 0 18px 0 0; vertical-align: middle;"><img src="${SITE}/dreamtech/dwsa27-logo-15th-reverse.png" alt="DreamWeek San Antonio 2027" width="190" style="display: block; width: 190px; height: auto; border: 0;" /></td>
  <td style="padding: 0 18px 0 0; vertical-align: middle;"><div style="width: 1px; height: 40px; background-color: rgba(255,255,255,0.35);"></div></td>
  <td style="vertical-align: middle;"><img src="${SITE}/dreamtech/devsa-alt-logo.png" alt="DEVSA" width="56" style="display: block; width: 56px; height: auto; border: 0;" /></td>
</tr></table>`

/** DreamWeek San Antonio's red, blue and gold, as the card's top rule. */
export const DREAMTECH_EMAIL_BAR: [string, string, string] = ["#ee3e2e", "#0076c6", "#fbb731"]

/** The week a speaker picked rides in `considerFor` as "DreamTech 2027: Jan 19–21" (components/dreamtech/dreamtech-forms.tsx). */
function weekLine(considerFor: string | null | undefined): string | null {
  const week = considerFor?.replace(`${DREAMTECH_LABEL}: `, "").trim()
  if (!week) return null
  const w = DREAMTECH_WEEKS.find((x) => x.label === week)
  return w ? esc(w.long) : esc(week)
}

export function DreamtechTalkThankYouEmail({
  name,
  sessionTitle,
  sessionFormat,
  audienceLevel,
  week,
}: {
  name: string
  sessionTitle: string
  sessionFormat?: string | null
  audienceLevel?: string | null
  week?: string | null
}): string {
  return emailShell({
    title: "Your DreamTech talk is in",
    preheader: `We have "${esc(sessionTitle)}" for DreamTech at DreamWeek San Antonio 2027.`,
    header: DREAMTECH_EMAIL_HEADER,
    bar: DREAMTECH_EMAIL_BAR,
    body: `
      ${eyebrow("DreamTech &middot; DreamWeek San Antonio 2027", "#5ab0ea")}
      ${heading(`Thanks, ${firstNameOf(name)}. Your talk is in.`)}
      ${paragraph(
        "Thanks for answering DreamTech&rsquo;s call for speakers. This year DreamWeek San Antonio brought in DEVSA to power DreamTech, its tech category: nine days of talks, workshops and demos downtown, January 19&ndash;29, built by San Antonio&rsquo;s learners and builders."
      )}
      ${panel(
        `<p style="margin: 0 0 12px 0; font-size: 18px; font-weight: 700; color: #ffffff; line-height: 1.35;">${esc(sessionTitle)}</p>
        ${chips([sessionFormat, audienceLevel], { bg: "rgba(0, 118, 198, 0.22)", fg: "#8cc8f2" })}`,
        { label: "Your talk" }
      )}
      ${panel(
        rows([
          ["Week you picked", weekLine(week)],
          ["DEVSA&rsquo;s DreamTech days", DREAMTECH_WEEKS.map((w) => esc(w.long)).join("<br />")],
          ["Where", `Geekdom, ${esc(DREAMTECH_ADDRESS)}, downtown San Antonio`],
        ]),
        { label: "DreamTech" }
      )}
      ${panel(
        list([
          `We review every talk after the call closes on ${esc(DREAMTECH_CLOSES_LABEL)}`,
          "You&rsquo;ll hear back by email either way",
          "Selected speakers get their day, their room and the A/V details",
        ]),
        { label: "What happens next" }
      )}
      ${button(`${SITE}${DREAMTECH_PATH}`, "See DreamTech", "#0076c6")}
      <div style="height: 20px; line-height: 20px; font-size: 0;">&nbsp;</div>
      ${paragraph("Questions in the meantime? Reply to this email. #DWSA2027", { last: true })}
    `,
  })
}

export function getDreamtechTalkThankYouSubject(sessionTitle: string): string {
  return `Your DreamTech talk is in: "${sessionTitle}" | DreamWeek San Antonio 2027`
}
