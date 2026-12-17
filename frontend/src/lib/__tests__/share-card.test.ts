import { describe, expect, it } from "vitest"
import { campaignCardParams, truncateAtWord, urgentItems } from "@/lib/share-card"
import type { PublicCampaignPriority } from "@/types"

const labels = { MEDICINE: "Medicamentos", WATER: "Agua", FOOD: "Alimentos", HYGIENE: "Higiene" }
const p = (category: string, level: PublicCampaignPriority["level"], product: string | null = null) =>
  ({ category, level, product_display_name: product, note: null }) as PublicCampaignPriority

describe("truncateAtWord", () => {
  it("keeps short text as is", () => {
    expect(truncateAtWord("Sismo en Venezuela", 90)).toBe("Sismo en Venezuela")
  })

  it("cuts at the last whole word and adds an ellipsis", () => {
    const out = truncateAtWord("Terremoto en Venezuela: ayuda humanitaria desde México para los damnificados de Mérida y Trujillo", 90)
    expect(out.length).toBeLessThanOrEqual(90)
    expect(out.endsWith("…")).toBe(true)
    expect(out).not.toMatch(/\sT…$/)
    expect(out).toBe("Terremoto en Venezuela: ayuda humanitaria desde México para los damnificados de Mérida y…")
  })
})

describe("urgentItems", () => {
  it("lists only urgent items, product names first-class, at most three", () => {
    const campaign = {
      priorities: [
        p("MEDICINE", "URGENT"), p("WATER", "URGENT"), p("MEDICINE", "URGENT", "Suero oral"),
        p("HYGIENE", "URGENT"), p("FOOD", "ACCEPTED"),
      ],
    }
    expect(urgentItems(campaign, labels)).toEqual(["Medicamentos", "Agua", "Suero oral"])
  })

  it("is empty without priorities", () => {
    expect(urgentItems({}, labels)).toEqual([])
  })
})

describe("campaignCardParams", () => {
  it("adds the urgent line and the destination when there are", () => {
    expect(campaignCardParams({ priorities: [p("WATER", "URGENT")] }, labels, "Se necesita con urgencia", "Venezuela"))
      .toEqual({ urgentLabel: "Se necesita con urgencia", urgent: "Agua", destination: "Venezuela" })
  })

  it("omits what the campaign does not have", () => {
    expect(campaignCardParams({ priorities: [p("FOOD", "ACCEPTED")] }, labels, "x", null)).toEqual({})
  })
})
