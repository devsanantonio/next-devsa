import { emailShell, eyebrow, heading, paragraph, panel, rows, list, button, esc, firstNameOf, C } from "./layout"
import { DREAMTECH_EMAIL_BAR, DREAMTECH_EMAIL_HEADER } from "./dreamtech-talk-thank-you"
import { DREAMTECH_VENUE } from "@/data/dreamtech/2027"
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

/** Parking as DEVSA gives it for every DreamTech session; Downtown Thursday only when the talk runs past 5 PM on a Thursday. */
function parking(s: SpeakerSchedule): string {
  const [y, mo, d] = s.date.split("-").map(Number)
  const thursdayEvening = new Date(Date.UTC(y, mo - 1, d)).getUTCDay() === 4 && minutesOf(s.end) > 17 * 60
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

export function DreamtechTalkAcceptedEmail({
  name,
  sessionTitle,
  schedule,
  bio,
  linkedin,
}: {
  name: string
  sessionTitle: string
  schedule: SpeakerSchedule
  bio?: string | null
  linkedin?: string | null
}): string {
  const title = schedule.title?.trim() || sessionTitle
  const day = scheduleDay(schedule.date)
  const times = scheduleTimes(schedule.start, schedule.end)
  const length = minutesOf(schedule.end) - minutesOf(schedule.start)

  const missing = [
    !bio?.trim() ? "A short bio, two or three sentences, for your listing" : null,
    !linkedin?.trim() ? "A LinkedIn or website link" : null,
    "A headshot, if you&rsquo;d like one used when we promote your talk",
  ].filter((x): x is string => Boolean(x))

  const banner = schedule.bannerUrl
    ? `<img src="${esc(schedule.bannerUrl)}" alt="${esc(`DreamTech session banner for ${title}, ${day}, ${times}`)}" width="536" style="display: block; width: 100%; max-width: 536px; height: auto; margin: 0 0 14px 0; border: 0; border-radius: 10px;" />`
    : ""

  return emailShell({
    title: "Your DreamTech talk is accepted",
    preheader: `You're speaking at DreamTech on ${day}, ${times}. Your time, the room and parking are inside.`,
    header: DREAMTECH_EMAIL_HEADER,
    bar: DREAMTECH_EMAIL_BAR,
    body: `
      ${eyebrow("Talk accepted &middot; DreamWeek San Antonio 2027", "#5ab0ea")}
      ${heading(`You&rsquo;re in, ${firstNameOf(name)}.`)}
      ${paragraph(
        `We&rsquo;d love to have you speak at DreamTech, DreamWeek San Antonio&rsquo;s tech category, powered this year by DEVSA. Here&rsquo;s everything you need for the day.`
      )}
      ${panel(
        `<p style="margin: 0 0 14px 0; font-size: 18px; font-weight: 700; color: #ffffff; line-height: 1.35;">${esc(title)}</p>
        ${rows([
          ["When", `${esc(day)}<br />${esc(times)}`],
          ["Length", `${length} minutes, questions included`],
          ["Where", `${esc(DREAMTECH_VENUE.name)}, ${esc(DREAMTECH_VENUE.floor)}<br />${esc(DREAMTECH_VENUE.street)}, downtown`],
        ])}`,
        { label: "Your talk" }
      )}
      ${button(calendarLink(title, schedule), "Add it to your calendar", "#0076c6")}
      <div style="height: 22px; line-height: 22px; font-size: 0;">&nbsp;</div>
      ${panel(
        list([
          "Arrive 15 minutes early so you can set up and test your screen",
          "There&rsquo;s a TV to show your laptop on. Bring your adapter if your laptop has no HDMI port",
          "The room seats about 80, and every DreamTech session is free and open to everyone",
          "The Give-a-LOT computer drive runs all day: bring a working laptop or desktop to donate if you have one",
        ]),
        { label: "On the day" }
      )}
      ${panel(`<p style="${SMALL}">${parking(schedule)} Geekdom is on the 3rd floor of the Rand building, ${esc(DREAMTECH_VENUE.street)}.</p>`, {
        label: "Parking",
      })}
      ${
        banner || schedule.listingUrl
          ? panel(
              `${banner}<p style="${SMALL}">Your talk${schedule.listingUrl ? " is listed on dreamweek.org" : " has its own banner"}. Share it with your network: speakers who post their talk fill the room.</p>
              ${schedule.listingUrl ? button(esc(schedule.listingUrl), "See your listing", "#0076c6") : ""}`,
              { label: "Share your talk" }
            )
          : ""
      }
      ${panel(list(missing), { label: "Send us, when you can" })}
      ${paragraph(`<strong style="color: #ffffff;">One thing to do now:</strong> reply to this email to confirm you&rsquo;re still in, and send anything from the list above.`)}
      ${paragraph("Questions, or need something for the room? Reply here too. #DWSA2027", { last: true })}
    `,
  })
}

export function getDreamtechTalkAcceptedSubject(title: string, schedule: SpeakerSchedule): string {
  return `You're speaking at DreamTech, ${scheduleDay(schedule.date)}: "${title}"`
}
