import { emailShell, eyebrow, heading, paragraph, panel, rows, list, button, esc, firstNameOf, C } from "./layout"
import { DREAMTECH_EMAIL_BAR, DREAMTECH_EMAIL_HEADER } from "./dreamtech-talk-thank-you"
import { DREAMTECH_SCHEDULE_LOCKED_LABEL, DREAMTECH_VENUE } from "@/data/dreamtech/2027"
import type { SpeakerSchedule } from "@/lib/firebase-admin"

/**
 * The acceptance for a DreamTech talk. The generic SpeakerAcceptedEmail said "you're in" and that the organizers would
 * be in touch with the slot, which left every DreamTech speaker waiting on a second email. This one is the email a
 * speaker needs: their day and time, the room, parking, their banner and listing to share, whatever their
 * submission is still missing, and one thing to do (reply to confirm). Jesse, 2026-12-16.
 *
 * Branded the way the DreamTech thank-you is: DreamWeek San Antonio's 2027 logo beside DEVSA's, their red/blue/gold
 * rule. The shell (sender, footer) stays DEVSA's, since DEVSA reviewed the talk and replies come back to DEVSA.
 *
 * It needs the talk's schedule, set in the admin's speaker panel; the route refuses to send without one.
 */

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}
const clock = (hhmm: string, withMeridiem = true) => {
  const [h, m] = hhmm.split(":").map(Number)
  const h12 = h % 12 || 12
  return `${h12}:${String(m).padStart(2, "0")}${withMeridiem ? (h < 12 ? " AM" : " PM") : ""}`
}

/** "Thursday, January 21" from "2027-01-21", read as a calendar date (no time zone to shift it). */
export function scheduleDay(date: string): string {
  const [y, mo, d] = date.split("-").map(Number)
  const dow = new Date(Date.UTC(y, mo - 1, d)).getUTCDay()
  return `${DAYS[dow]}, ${MONTHS[mo - 1]} ${d}`
}

/** "12:15–1:00 PM", or "11:30 AM–12:15 PM" across noon. */
export function scheduleTimes(start: string, end: string): string {
  const sameHalf = minutesOf(start) < 720 === minutesOf(end) < 720
  return `${clock(start, !sameHalf)}–${clock(end)}`
}

function calendarLink(title: string, s: SpeakerSchedule): string {
  const stamp = (t: string) => `${s.date.replace(/-/g, "")}T${t.replace(":", "")}00`
  const where = `${DREAMTECH_VENUE.name}, ${DREAMTECH_VENUE.street}, ${DREAMTECH_VENUE.floor}, ${DREAMTECH_VENUE.city}, ${DREAMTECH_VENUE.region} ${DREAMTECH_VENUE.postal}`
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(`Speaking at DreamTech: ${title}`)}` +
    `&dates=${stamp(s.start)}/${stamp(s.end)}&ctz=America/Chicago` +
    `&location=${encodeURIComponent(where)}` +
    `&details=${encodeURIComponent("Your DreamTech talk at DreamWeek San Antonio 2027. Questions? Reply to the acceptance email from DEVSA.")}`
  )
}

/** Parking as DEVSA gives it for every DreamTech session; Downtown Thursday only when a scheduled talk runs past 5 PM on a Thursday. */
function parking(s?: SpeakerSchedule | null): string {
  let thursdayEvening = false
  if (s) {
    const [y, mo, d] = s.date.split("-").map(Number)
    thursdayEvening = new Date(Date.UTC(y, mo - 1, d)).getUTCDay() === 4 && minutesOf(s.end) > 17 * 60
  }
  return [
    "Park at the City Tower Garage (60 N Flores St, entrances on Flores and Main), right next door to the Rand building, $10 all day. If it&rsquo;s full, St. Mary&rsquo;s Garage (205 E Travis St) is next closest, then the Houston Street Garage (240 E Houston St).",
    thursdayEvening
      ? "It&rsquo;s a Thursday: from 5 PM, Downtown Thursday makes parking free at City-owned garages, St. Mary&rsquo;s included (City Tower isn&rsquo;t part of it)."
      : null,
    "The Central Library Garage (600 Soledad St) gives 3 hours free with validation. Street parking on Main and Soledad uses the SAPark app; meters are paid on weekdays until 6 PM. Disabled placard holders park free at City garages and meters.",
  ]
    .filter(Boolean)
    .join(" ")
}

const SMALL = `margin: 0; font-size: 14px; color: ${C.body}; line-height: 1.65;`
const NOTE = `margin: 0 0 16px 0; font-size: 14px; color: ${C.text}; line-height: 1.6;`

/**
 * With no schedule saved, the email leads with when the schedule will be confirmed and leaves out the day, time,
 * length and calendar link (Jesse, 2026-12-16: accept now, send the slots once the schedule is locked). With one, it
 * is the second email, "your time is confirmed": the slot, the listing to share for RSVPs, and a reply to confirm
 * (2026-12-30), with no list of things to send us (Jesse, same day). By then the speaker has the acceptance, so this one doesn't accept them again.
 */
export function DreamtechTalkAcceptedEmail({
  name,
  sessionTitle,
  schedule,
  bio,
  linkedin,
}: {
  name: string
  sessionTitle: string
  schedule?: SpeakerSchedule | null
  bio?: string | null
  linkedin?: string | null
}): string {
  const title = schedule?.title?.trim() || sessionTitle
  const slot = schedule
    ? { day: scheduleDay(schedule.date), times: scheduleTimes(schedule.start, schedule.end), length: minutesOf(schedule.end) - minutesOf(schedule.start) }
    : null
  const lockLabel = esc(DREAMTECH_SCHEDULE_LOCKED_LABEL)

  // The listing's title is sometimes ours, not the speaker's: when it reads differently, say so and let them fix it.
  const plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
  const retitled = slot && plain(title) !== plain(sessionTitle)

  const missing = [
    !bio?.trim() ? "A short bio, two or three sentences, for your listing" : null,
    !linkedin?.trim() ? "A LinkedIn or website link" : null,
    "A headshot, if you&rsquo;d like one used when we promote your talk",
  ].filter((x): x is string => Boolean(x))

  const banner = schedule?.bannerUrl
    ? `<img src="${esc(schedule.bannerUrl)}" alt="${esc(`DreamTech session banner for ${title}${slot ? `, ${slot.day}, ${slot.times}` : ""}`)}" width="536" style="display: block; width: 100%; max-width: 536px; height: auto; margin: 0 0 14px 0; border: 0; border-radius: 10px;" />`
    : ""
  const listingUrl = schedule?.listingUrl

  const where: [string, string] = ["Where", `${esc(DREAMTECH_VENUE.name)}, ${esc(DREAMTECH_VENUE.floor)}<br />${esc(DREAMTECH_VENUE.street)}, downtown`]

  return emailShell({
    title: slot ? "Your DreamTech time is confirmed" : "Your DreamTech talk is accepted",
    preheader: slot
      ? `${slot.day}, ${slot.times}, at Geekdom. Please reply to confirm. Your RSVP link and parking are inside.`
      : `You're speaking at DreamTech. We'll confirm your date and time by ${DREAMTECH_SCHEDULE_LOCKED_LABEL}.`,
    header: DREAMTECH_EMAIL_HEADER,
    bar: DREAMTECH_EMAIL_BAR,
    body: `
      ${eyebrow(`${slot ? "Time confirmed" : "Talk accepted"} &middot; DreamWeek San Antonio 2027`, "#5ab0ea")}
      ${heading(slot ? `${firstNameOf(name)}, your time is set.` : `You&rsquo;re in, ${firstNameOf(name)}.`)}
      ${paragraph(
        slot
          ? `The DreamTech schedule is final. You&rsquo;re speaking on <strong style="color: #ffffff;">${esc(slot.day)}, ${esc(slot.times)}</strong>. <strong style="color: #ffffff;">Please reply to this email to confirm that works for you.</strong>`
          : `We&rsquo;d love to have you speak at DreamTech, DreamWeek San Antonio&rsquo;s tech category, powered this year by DEVSA.`
      )}
      ${
        slot
          ? ""
          : paragraph(
              `We&rsquo;re finalizing the schedule now and expect to lock it by <strong style="color: #ffffff;">${lockLabel}</strong>. We&rsquo;ll email you your date and time as soon as it&rsquo;s set. Everything else you need is below.`
            )
      }
      ${panel(
        `<p style="margin: 0 0 14px 0; font-size: 18px; font-weight: 700; color: #ffffff; line-height: 1.35;">${esc(title)}</p>
        ${rows(
          slot
            ? [["When", `${esc(slot.day)}<br />${esc(slot.times)}`], ["Length", `${slot.length} minutes, questions included`], where]
            : [["When", `Confirmed by ${lockLabel}`], ["Days", "January 19&ndash;21 and 26&ndash;28"], where]
        )}`,
        { label: "Your talk" }
      )}
      ${
        slot && schedule
          ? `${retitled ? `<p style="${NOTE}">This is your title as it&rsquo;s listed on dreamweek.org. If you&rsquo;d like it changed, tell us when you reply.</p>` : ""}
      ${button(calendarLink(title, schedule), "Add it to your calendar", "#0076c6")}
      <div style="height: 22px; line-height: 22px; font-size: 0;">&nbsp;</div>`
          : ""
      }
      ${panel(
        list([
          "Arrive 15 minutes early so you can set up and test your screen",
          "There&rsquo;s a TV to show your laptop on. Bring your adapter if your laptop has no HDMI port",
          "The room seats about 80, and every DreamTech session is free and open to everyone",
        ]),
        { label: "On the day" }
      )}
      ${panel(`<p style="${SMALL}">${parking(schedule)} Geekdom is on the 3rd floor of the Rand building, ${esc(DREAMTECH_VENUE.street)}.</p>`, {
        label: "Parking",
      })}
      ${
        banner || listingUrl
          ? panel(
              `${banner}<p style="${SMALL}">${listingUrl ? "This is your talk&rsquo;s page on dreamweek.org, where people RSVP. Post the link and tag DEVSA and DreamWeek San Antonio" : "Your talk has its own banner. Share it with your network"}: speakers who post their talk fill the room.</p>
              ${listingUrl ? button(esc(listingUrl), "Open your RSVP page", "#0076c6") : ""}`,
              { label: "Share your talk" }
            )
          : ""
      }
      ${slot ? "" : panel(list(missing), { label: "Send us, when you can" })}
      ${slot ? "" : paragraph(`<strong style="color: #ffffff;">One thing to do now:</strong> reply to this email to confirm you&rsquo;re still in, and send anything from the list above.`)}
      ${paragraph("Questions, or need something for the room? Reply here too. #DWSA2027", { last: true })}
    `,
  })
}

export function getDreamtechTalkAcceptedSubject(title: string, schedule?: SpeakerSchedule | null): string {
  return schedule
    ? `Your DreamTech time: ${scheduleDay(schedule.date)}, ${scheduleTimes(schedule.start, schedule.end)}. Please confirm`
    : `You're speaking at DreamTech: "${title}"`
}
