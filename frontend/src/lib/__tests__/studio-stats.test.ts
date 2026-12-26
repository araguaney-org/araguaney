import { describe, expect, it } from "vitest"
import { studioStatCards } from "@/lib/studio-stats"
import type { NationalDashboardOut } from "@/types"

const labels = {
  stat_active_centers: "Centros activos",
  stat_sealed_boxes: "Cajas selladas",
  stat_shipments_sent: "Envíos despachados",
  stat_active_categories: "Categorías con inventario",
}

const response: NationalDashboardOut = {
  totals: {
    boxes_in_transit: 0,
    total_boxes_sealed: 12,
    total_units_sealed: 340,
    total_weight_kg: 80.5,
    total_intakes: 7,
    total_shipments_sent: 2,
    active_centers: 3,
  },
  by_category: [
    { category: "FOOD", total_units: 200, box_count: 8 },
    { category: "WATER", total_units: 140, box_count: 4 },
  ],
  by_center: [],
  by_inn: [],
}

describe("studioStatCards", () => {
  it("reads the figures from totals, not from the top level", () => {
    expect(studioStatCards(response, labels)).toEqual([
      { label: "Centros activos", value: 3 },
      { label: "Cajas selladas", value: 12 },
      { label: "Envíos despachados", value: 2 },
      { label: "Categorías con inventario", value: 2 },
    ])
  })

  it("shows zeros, not blanks, when there is no stock yet", () => {
    const empty: NationalDashboardOut = {
      ...response,
      totals: { ...response.totals, total_boxes_sealed: 0, total_shipments_sent: 0, active_centers: 0 },
      by_category: [],
    }
    expect(studioStatCards(empty, labels).map((c) => c.value)).toEqual([0, 0, 0, 0])
  })
})
