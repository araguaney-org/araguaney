import { describe, expect, it } from "vitest"

import {
  PRIORITY_CATEGORIES,
  categoryLevels,
  groupPrioritiesByLevel,
  productPriorities,
  removePriority,
  upsertPriority,
} from "@/lib/campaign-priorities"
import type { CampaignPriority, PublicCampaignPriority } from "@/types"

/* La sección de prioridades de /eventos/[slug] agrupa por nivel: urgente, se
 * recibe, suficiente. El backend ya las manda ordenadas; aquí solo se agrupan
 * sin reordenar dentro de cada nivel, y un nivel vacío no aparece. */

function pub(level: string, category: string, product: string | null = null): PublicCampaignPriority {
  return { level: level as PublicCampaignPriority["level"], category, product_display_name: product, note: null }
}

describe("groupPrioritiesByLevel", () => {
  it("returns nothing when no priority is set", () => {
    expect(groupPrioritiesByLevel([])).toEqual([])
  })

  it("groups in level order and skips empty levels", () => {
    const groups = groupPrioritiesByLevel([
      pub("ENOUGH", "TOOL"),
      pub("URGENT", "MEDICINE"),
      pub("URGENT", "MEDICINE", "Insulina"),
    ])
    expect(groups.map((g) => g.level)).toEqual(["URGENT", "ENOUGH"])
    expect(groups[0].items.map((i) => i.product_display_name)).toEqual([null, "Insulina"])
  })

  it("ignores a level it does not know instead of inventing a section", () => {
    expect(groupPrioritiesByLevel([pub("MAYBE", "FOOD")])).toEqual([])
  })
})

function row(category: string, level: string, product: string | null = null): CampaignPriority {
  return {
    id: `${category}-${product ?? "all"}`,
    campaign_id: "c1",
    category,
    product_type_id: product ? `p-${product}` : null,
    product_display_name: product,
    level: level as CampaignPriority["level"],
    note: null,
    updated_at: null,
  }
}

describe("editor helpers", () => {
  it("lists every product category once", () => {
    expect(PRIORITY_CATEGORIES).toHaveLength(8)
    expect(new Set(PRIORITY_CATEGORIES).size).toBe(8)
  })

  it("maps category rows only, leaving products apart", () => {
    const rows = [row("FOOD", "URGENT"), row("MEDICINE", "ACCEPTED", "Insulina")]
    expect(Object.keys(categoryLevels(rows))).toEqual(["FOOD"])
    expect(productPriorities(rows).map((r) => r.product_display_name)).toEqual(["Insulina"])
  })
})

describe("upsertPriority / removePriority", () => {
  const row = (id: string, category: string, level: CampaignPriority["level"]): CampaignPriority => ({
    id, campaign_id: "c", category, product_type_id: null, product_display_name: null,
    level, note: null, updated_at: null,
  })

  it("replaces the saved row in place, so the selector shows the new level", () => {
    const before = [row("a", "MEDICINE", "URGENT"), row("b", "FOOD", "ACCEPTED")]
    const after = upsertPriority(before, row("b", "FOOD", "ENOUGH"))
    expect(categoryLevels(after).FOOD?.level).toBe("ENOUGH")
    expect(after.map((p) => p.id)).toEqual(["a", "b"])
    expect(before[1].level).toBe("ACCEPTED")
  })

  it("adds a row that did not exist yet", () => {
    const after = upsertPriority([row("a", "MEDICINE", "URGENT")], row("b", "WATER", "URGENT"))
    expect(categoryLevels(after).WATER?.level).toBe("URGENT")
  })

  it("removes a cleared row", () => {
    const after = removePriority([row("a", "MEDICINE", "URGENT"), row("b", "FOOD", "ACCEPTED")], "a")
    expect(categoryLevels(after).MEDICINE).toBeUndefined()
  })
})
