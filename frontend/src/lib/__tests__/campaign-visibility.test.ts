import { describe, expect, it } from "vitest"
import { canBePublic, publicPageHref } from "../campaign-visibility"
import type { Campaign } from "@/types"

const base: Campaign = {
  id: "c1",
  name: "Sismo Caracas",
  slug: "sismo-caracas",
  origin_country: null,
  destination_country: "VE",
  description: null,
  start_date: null,
  end_date: null,
  is_active: true,
  is_general: false,
  is_public: true,
  created_at: "2026-12-17T00:00:00Z",
}

describe("publicPageHref", () => {
  it("links to the event page when the campaign is public and active", () => {
    expect(publicPageHref(base)).toBe("/eventos/sismo-caracas")
  })

  it("has no link for an internal campaign", () => {
    expect(publicPageHref({ ...base, is_public: false })).toBeNull()
  })

  it("has no link while the campaign is inactive (the page answers 404)", () => {
    expect(publicPageHref({ ...base, is_active: false })).toBeNull()
  })

  it("never links the general campaign", () => {
    expect(publicPageHref({ ...base, is_general: true })).toBeNull()
  })

  it("has no link without a slug", () => {
    expect(publicPageHref({ ...base, slug: null })).toBeNull()
  })

  it("encodes the slug", () => {
    expect(publicPageHref({ ...base, slug: "a b" })).toBe("/eventos/a%20b")
  })
})

describe("canBePublic", () => {
  it("is false only for the general campaign", () => {
    expect(canBePublic(base)).toBe(true)
    expect(canBePublic({ ...base, is_general: true })).toBe(false)
  })
})
