import { AccessRequestForm } from "@/components/access-request-form"
import Link from "next/link"
import { ArrowLeft, Building2, CalendarPlus, Mic2, Users } from "lucide-react"

/**
 * What an approved organizer actually gets, one line each. Every line maps to something real in the
 * portal (events with co-hosts, the group's Building Together page, RSVPs with a waitlist and check-in,
 * calls for speakers), so the page never promises a capability the dashboard does not have.
 * Kept to a scannable list on purpose: each item used to carry a two-line description, and with the
 * paragraph above and the note below, the column read as a wall of grey text beside the form.
 */
const CAPABILITIES = [
  { icon: CalendarPlus, title: "Post events to the community calendar, with co-hosts" },
  { icon: Building2, title: "Keep your group's page current" },
  { icon: Users, title: "RSVPs, a waitlist and check-in" },
  { icon: Mic2, title: "Open a call for speakers" },
]

export default function OrganizersPage() {
  return (
    <main className="flex min-h-dvh items-center bg-white">
      {/* Splits at lg: below 1024px the two columns would be ~290px each, too
          narrow for both the copy and the form, so it stacks instead. */}
      <div className="page-shell grid items-center gap-12 py-24 md:py-28 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        {/* Left: the invitation */}
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <Link
              href="/events"
              className="inline-flex w-fit items-center gap-2 text-[13px] font-medium text-gray-500 transition-colors hover:text-gray-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to the calendar
            </Link>

            {/* An invitation, not a pitch for one group: the line the roundtable post closed on
                ("Your seat is open: devsa.community/organizers"), so whoever follows that link lands
                on the words that brought them. It replaced "One platform for everyone building San
                Antonio", which spoke to everyone on a page that is for organizers and student
                leaders, in a word ("platform") DEVSA doesn't use for itself. */}
            <h1 className="font-sans text-4xl font-black leading-[0.95] tracking-[-0.02em] text-balance text-gray-900 md:text-5xl">
              Your seat is{" "}
              <span className="font-light italic text-[#ef426f]">open.</span>
            </h1>

            <p className="max-w-xl text-lg font-light leading-[1.4] text-gray-700 md:text-xl">
              Run a community group or a student org? Organizer access puts it on{" "}
              <strong className="font-semibold text-gray-900">one calendar, one directory, one audience</strong>.
            </p>
          </div>

          <ul className="flex flex-col gap-3">
            {CAPABILITIES.map(({ icon: Icon, title }) => (
              <li key={title} className="flex items-center gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                  <Icon className="h-4 w-4 text-[#ef426f]" />
                </span>
                <span className="text-base font-medium text-gray-900">{title}</span>
              </li>
            ))}
          </ul>

          <p className="max-w-xl border-t border-gray-200 pt-6 text-sm leading-relaxed text-gray-600">
            A DEVSA admin reviews every request. Already on{" "}
            <Link
              href="/buildingtogether"
              className="font-medium text-gray-700 underline decoration-gray-300 underline-offset-2 transition-colors hover:text-gray-900"
            >
              Building Together
            </Link>
            ? Pick your group in the form.
          </p>
        </div>

        {/* Right: the request form */}
        <div className="lg:sticky lg:top-28">
          <AccessRequestForm />
        </div>
      </div>
    </main>
  )
}
