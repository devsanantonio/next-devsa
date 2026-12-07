import { describe, expect, test } from "vitest"
import { suggest, type NotFoundIndex } from "@/lib/not-found-suggest"

const index: NotFoundIndex = {
  events: [
    { title: "Tech Tuesdays", slug: "tech-tuesdays-oct-20", history: [], day: "Oct 20", at: Date.parse("2026-10-20T23:00:00Z") },
    { title: "Tech Tuesdays", slug: "tech-tuesdays-dec-15", history: ["tech-tuesdays-mv1cvoco"], day: "Dec 15", at: Date.parse("2026-12-15T23:00:00Z") },
    { title: "Tech Tuesdays", slug: "tech-tuesdays-jan-19", history: [], day: "Jan 19", at: Date.parse("2027-01-19T23:00:00Z") },
    { title: "Datanauts Holiday Bash 2026", slug: "datanauts-holiday-bash-2026-dec-10", history: [], day: "Dec 10", at: Date.parse("2026-12-10T23:00:00Z") },
  ],
  groups: [{ id: "alamo-python", name: "Alamo Python" }, { id: "acm-utsa", name: "ACM UTSA" }],
  partners: [{ id: "geekdom", name: "Geekdom" }],
}
const NOW = Date.parse("2026-12-06T18:00:00Z")
const first = (path: string) => suggest(path, index, NOW)[0]?.href

describe("the 404's did-you-mean", () => {
  test("an event under the wrong prefix, a typo, a dropped date, or its old address", () => {
    expect(first("/event/tech-tuesdays-dec-15")).toBe("/events/tech-tuesdays-dec-15")
    // a recurring event is offered once, at its next date, even when the typo matches a past session's address
    expect(first("/events/tech-tuesdays-oct-2")).toBe("/events/tech-tuesdays-dec-15")
    expect(suggest("/events/techtuesdays", index, NOW)).toHaveLength(1)
    expect(first("/events/techtuesdays")).toBe("/events/tech-tuesdays-dec-15")
    expect(first("/events/tech-tuesdays")).toBe("/events/tech-tuesdays-dec-15")
    expect(first("/event/tech-tuesdays-mv1cvoco")).toBe("/events/tech-tuesdays-dec-15")
    expect(suggest("/events/tech-tuesdays", index, NOW)[0].detail).toBe("Dec 15")
  })
  test("groups, partners and the site's own pages", () => {
    expect(first("/buildingtogether/alamo-pythn")).toBe("/buildingtogether/alamo-python")
    expect(first("/geekdom")).toBe("/buildingtogether/geekdom")
    expect(first("/evnts")).toBe("/events")
    expect(first("/about-us")).toBe("/about")
    expect(first("/give-talk")).toBe("/give-a-talk")
  })
  test("no guess when nothing is close", () => {
    expect(suggest("/qwerty-zzz", index)).toEqual([])
    expect(suggest("/", index)).toEqual([])
  })
  test("never more than two, never the same page twice", () => {
    const s = suggest("/tech", index, NOW)
    expect(s.length).toBeLessThanOrEqual(2)
    expect(new Set(s.map((x) => x.href)).size).toBe(s.length)
  })
})

describe("no false friends", () => {
  test("retired features and unrelated words get no guess", () => {
    for (const p of ["/bounties", "/jobs", "/login", "/blog"]) expect(suggest(p, index)).toEqual([])
  })
  test("common words land on the right page", () => {
    expect(first("/donate")).toBe("/buildingtogether#donate")
    expect(first("/model")).toBe("/events/the-model")
  })
})
