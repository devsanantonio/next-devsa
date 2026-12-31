import { Montserrat } from "next/font/google"

/** DreamWeek San Antonio's heavy caps (Montserrat stands in for their Gotham), on /events/dreamtech and its banner in
 *  the calendar only. */
export const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-montserrat", display: "swap" })
