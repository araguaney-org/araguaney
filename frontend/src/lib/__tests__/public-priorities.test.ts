import { describe, expect, it } from "vitest"

import { aggregatePriorities, prioritiesForCategory } from "@/lib/public-priorities"
import type { PublicCampaignPriorities, PublicCampaignPriority } from "@/types"

/* /necesidades cruza lo que marcan las campañas públicas: cada cosa una vez por
 * nivel, con un enlace a cada campaña que la marca, en el idioma de la página. */

function p(
  level: PublicCampaignPriority["level"],
  category: string,
  product: string | null = null,
  note: string | null = null,
): PublicCampaignPriority {
  return { level, category, product_display_name: product, note }
}

function campaign(slug: string, priorities: PublicCampaignPriority[]): PublicCampaignPriorities {
  return { slug, name: slug.toUpperCase(), destination_country: "VE", priorities }
}

const huracan = campaign("huracan", [p("URGENT", "WATER", null, "Garrafones"), p("ACCEPTED", "FOOD")])
const sismo = campaign("sismo", [
  p("URGENT", "MEDICINE", "Insulina"),
  p("URGENT", "WATER"),
  p("ENOUGH", "FOOD"),
])

describe("aggregatePriorities", () => {
  it("returns nothing when no campaign marks anything", () => {
    expect(aggregatePriorities([], "es")).toEqual([])
    expect(aggregatePriorities([campaign("vacia", [])], "es")).toEqual([])
  })

  it("groups by level in the fixed order and skips empty levels", () => {
    const levels = aggregatePriorities([huracan, sismo], "es").map((l) => l.level)
    expect(levels).toEqual(["URGENT", "ACCEPTED", "ENOUGH"])
    expect(aggregatePriorities([huracan], "es").map((l) => l.level)).toEqual(["URGENT", "ACCEPTED"])
  })

  it("lists an item once per level with every campaign that marks it, newest campaign first", () => {
    const [urgent] = aggregatePriorities([huracan, sismo], "es")
    const water = urgent.items.find((i) => i.category === "WATER")
    expect(urgent.items.filter((i) => i.category === "WATER")).toHaveLength(1)
    expect(water?.campaigns.map((c) => c.slug)).toEqual(["huracan", "sismo"])
    expect(water?.campaigns.map((c) => c.note)).toEqual(["Garrafones", null])
  })

  it("dedupes product names case-insensitively", () => {
    const a = campaign("a", [p("URGENT", "MEDICINE", "Insulina")])
    const b = campaign("b", [p("URGENT", "MEDICINE", "insulina")])
    const [urgent] = aggregatePriorities([a, b], "es")
    expect(urgent.items).toHaveLength(1)
    expect(urgent.items[0].campaigns.map((c) => c.slug)).toEqual(["a", "b"])
  })

  it("keeps the same item in two levels when two campaigns disagree", () => {
    const groups = aggregatePriorities([huracan, sismo], "es")
    const food = groups.map((g) => [g.level, g.items.filter((i) => i.category === "FOOD").length])
    expect(food).toEqual([["URGENT", 0], ["ACCEPTED", 1], ["ENOUGH", 1]])
  })

  it("orders items by catalog category, whole category before its products", () => {
    const c = campaign("c", [
      p("URGENT", "WATER"),
      p("URGENT", "MEDICINE", "Insulina"),
      p("URGENT", "MEDICINE"),
      p("URGENT", "MEDICINE", "Amoxicilina"),
    ])
    const [urgent] = aggregatePriorities([c], "es")
    expect(urgent.items.map((i) => [i.category, i.product_display_name])).toEqual([
      ["MEDICINE", null],
      ["MEDICINE", "Amoxicilina"],
      ["MEDICINE", "Insulina"],
      ["WATER", null],
    ])
  })

  it("links to the campaign page in the page's language", () => {
    const href = (locale: string) => aggregatePriorities([huracan], locale)[0].items[0].campaigns[0].href
    expect(href("es")).toBe("/eventos/huracan")
    expect(href("en")).toMatch(/^\/en\/.+\/huracan$/)
    expect(href("pt")).toMatch(/^\/pt\/.+\/huracan$/)
  })
})

describe("prioritiesForCategory", () => {
  it("keeps only campaigns that mark the category, with only those rows", () => {
    const result = prioritiesForCategory([huracan, sismo], "MEDICINE", "es")
    expect(result).toEqual([
      { slug: "sismo", name: "SISMO", href: "/eventos/sismo", priorities: [p("URGENT", "MEDICINE", "Insulina")] },
    ])
  })

  it("is empty when nobody marks the category", () => {
    expect(prioritiesForCategory([huracan, sismo], "TOOL", "es")).toEqual([])
  })
})
