/**
 * DreamTech at DreamWeek San Antonio 2027, as DEVSA runs it: the facts the /dreamtech page, its two forms and the
 * admin read. DreamTech is DreamWeek San Antonio's tech category (its Empower pathway, colour blue); 2027 is the
 * first year DEVSA is brought in to power it, with Geekdom giving the room in kind (Jesse, 2026-12-04).
 *
 * DEVSA's DreamTech days are its own official events, at Geekdom: Tuesday to Thursday of each of the summit's last
 * two weeks. Two more DreamTech events were booked by their own hosts before DEVSA joined (the Radius Center on
 * January 22 and 23, Geekdom on the 29th); the forms offer only DEVSA's six days, but the page shows all of DreamTech
 * as one programme (Jesse, 2026-12-07: "alignment, collaboration and easy"), so those two are DREAMTECH_ALSO below.
 */

/** The page lives at /events/dreamtech, with /dreamtech redirecting there for posters and QR codes. */
export const DREAMTECH_PATH = "/events/dreamtech"

/**
 * The call for speakers and hosts closes at the end of Monday, December 21, 2026, San Antonio time (Jesse,
 * 2026-12-06; extended a day on 2026-12-20 for last-minute submissions). After it the page says so and hides its forms, the /events band comes down, and both routes refuse
 * DreamTech submissions.
 */
export const DREAMTECH_CLOSES_AT = "2026-12-22T00:00:00-06:00"
export const DREAMTECH_CLOSES_LABEL = "Monday, December 21"
/** The same date without the weekday, for tight spaces. Derived, so it can never disagree with the label. */
export const DREAMTECH_CLOSES_SHORT = DREAMTECH_CLOSES_LABEL.replace(/^[A-Za-z]+, /, "")
export const dreamtechCallOpen = (now = Date.now()) => now < Date.parse(DREAMTECH_CLOSES_AT)

/**
 * Speakers' days and times may still move until the schedule is locked, expected by Wednesday, December 30, 2026
 * (Jesse, 2026-12-16). Until then the acceptance email says so; from the 31st it stops saying it.
 */
export const DREAMTECH_SCHEDULE_LOCKED_AT = "2026-12-31T00:00:00-06:00"
export const DREAMTECH_SCHEDULE_LOCKED_LABEL = "Wednesday, December 30"
export const dreamtechScheduleTentative = (now = Date.now()) => now < Date.parse(DREAMTECH_SCHEDULE_LOCKED_AT)

/** Geekdom, DreamTech's home (in kind; Jesse, 2026-12-04): the Rand Building, downtown, on the 3rd floor (always
 *  given with the street, 2026-12-07, written "3rd Floor" as data/conferences.ts writes it). */
export const DREAMTECH_VENUE = { name: "Geekdom", street: "110 E Houston St", floor: "3rd Floor", city: "San Antonio", region: "TX", postal: "78205" }
export const DREAMTECH_ADDRESS = `${DREAMTECH_VENUE.street}, ${DREAMTECH_VENUE.floor}`

/** The speaker_submissions eventId. Its talks show in the admin's Speakers tab under this. */
export const DREAMTECH_EVENT_ID = "dreamtech-2027"
export const DREAMTECH_LABEL = "DreamTech 2027"

/** DreamTech's inbox (Jesse, 2026-12-16): where a speaker's reply goes (the thank-you, the acceptance, the decline),
 *  and where DEVSA's alerts about DreamTech talks and host requests are sent. Everything else uses EMAIL_REPLY_TO
 *  in lib/resend.ts and ALERT_EMAIL in lib/contact.ts. */
export const DREAMTECH_REPLY_TO = "jesse@dreamvoice.org"

/** DEVSA's six days, as weeks, for the page and for the forms' "which week" choice. */
export const DREAMTECH_WEEKS = [
  { key: "week-1", label: "Jan 19–21", long: "Tuesday to Thursday, January 19–21" },
  { key: "week-2", label: "Jan 26–28", long: "Tuesday to Thursday, January 26–28" },
] as const
export const DREAMTECH_EITHER_WEEK = "Either week"

/**
 * DreamWeek San Antonio at a glance, in its own published figures (its 2027 partner deck, DWSA2027_DreamTech-deck.pdf,
 * slides 3 and 5). Only the ones that need no footnote: the deck's 300K+ participants counts the MLK March, so it stays off.
 */
export const DWSA_FACTS = [
  { value: "15", label: "years of DreamWeek San Antonio" },
  { value: "200+", label: "events every January" },
  { value: "15", label: "categories, DreamTech one of them" },
  { value: "17 days", label: "January 15–31, across the city" },
] as const

/** DreamWeek San Antonio's own description of DreamTech, from its Empower page, word for word. */
export const DREAMTECH_TAGLINE = "Innovation with purpose. Technology for people."
export const DREAMTECH_DESCRIPTION =
  "Hands-on demos, youth labs, security workshops, and honest talk about artificial intelligence, all aimed at making technology work for real people, not the other way around."
/** The category's topics, in DreamWeek San Antonio's words. */
export const DREAMTECH_TOPICS = ["Technology", "Media", "AI", "Cybersecurity", "Digital culture", "Innovation", "Access"] as const

export const DREAMTECH_FORMATS = ["Talk (20–30 min)", "Lightning talk (under 10 min)", "Workshop or hands-on demo", "Panel", "Not sure yet"] as const
export const DREAMTECH_AUDIENCE = ["Beginner", "Intermediate", "Advanced", "All levels"] as const

/**
 * The rest of DreamTech: events DreamWeek San Antonio's hosting partners booked themselves, shown on the page beside
 * DEVSA's days, never apart from them. Facts as their DWSA pages give them (2026-12-07); RSVPs happen there.
 */
export const DREAMTECH_ALSO = [
  {
    title: "The Colors of Ai",
    day: "Fri–Sat",
    date: "Jan 22–23",
    host: "VODPOD MEDIA",
    where: "The Radius Center",
    url: "https://dreamweek.org/event/colors-of-ai-day/",
    // for the page's structured data, as their DWSA page gives them (Day 1 8:45 AM–6:30 PM; Day 2 from 9:45 AM)
    startDate: "2027-01-22T08:45:00-06:00",
    endDate: "2027-01-23",
    address: { street: "106 Auditorium Circle", postal: "78205" },
  },
  {
    title: "Your Stories Were Grant Evidence All Along.",
    day: "Fri",
    date: "Jan 29",
    host: "Elisa Cuellar, Storiecue Collective, with GrantAppli",
    where: "Geekdom",
    url: "https://dreamweek.org/event/stories-were-grant-evidence/",
    startDate: "2027-01-29T14:00:00-06:00",
    endDate: "2027-01-29T15:30:00-06:00",
    address: null,
  },
] as const
