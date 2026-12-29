import { describe, expect, it } from "vitest"

import {
  filterCenters,
  groupByCountry,
  groupOf,
  groupSize,
  initials,
  searchTerm,
  summarize,
} from "@/lib/center-map"
import type { CenterMapCenter, CenterMapGroup } from "@/types"

function group(over: Partial<CenterMapGroup> & Pick<CenterMapGroup, "role">): CenterMapGroup {
  return { total: 0, active: 0, matched: null, preview: [], ...over }
}

function center(over: Partial<CenterMapCenter>): CenterMapCenter {
  return {
    id: "c",
    name: "Centro",
    state_name: null,
    country_code: "MX",
    is_active: true,
    is_demo: false,
    can_manage: true,
    managers: [{ id: "m", name: "Lucía Ortega" }],
    groups: [group({ role: "coordinator" }), group({ role: "volunteer" })],
    people: [],
    ...over,
  }
}

const NET: CenterMapCenter[] = [
  center({
    id: "a",
    groups: [group({ role: "coordinator", total: 2, active: 2 }), group({ role: "volunteer", total: 14, active: 12 })],
  }),
  center({ id: "b", can_manage: false, groups: [group({ role: "volunteer", total: 6, active: 6 })] }),
  center({ id: "c", is_active: false }),
  center({ id: "d", country_code: "us", can_manage: false, managers: [] }),
]

const ALL = { scope: "all", includeInactive: false } as const

describe("center map (Fase 38)", () => {
  it("hides inactive centers unless asked", () => {
    expect(filterCenters(NET, ALL).map((c) => c.id)).toEqual(["a", "b", "d"])
    expect(filterCenters(NET, { ...ALL, includeInactive: true }).map((c) => c.id)).toEqual(["a", "b", "c", "d"])
  })

  it("narrows to the centers the person runs", () => {
    expect(filterCenters(NET, { ...ALL, scope: "mine" }).map((c) => c.id)).toEqual(["a"])
  })

  it("only sends a search long enough to mean something", () => {
    expect(searchTerm(" a ")).toBeNull()
    expect(searchTerm("  ")).toBeNull()
    expect(searchTerm(" ana ")).toBe("ana")
    expect(searchTerm("x".repeat(150))).toHaveLength(100)
  })

  it("groups by country keeping the server's order, whatever the case", () => {
    const groups = groupByCountry(filterCenters(NET, ALL))
    expect(groups.map((g) => [g.countryCode, g.centers.map((c) => c.id)])).toEqual([
      ["MX", ["a", "b"]],
      ["US", ["d"]],
    ])
  })

  it("counts active people from the group totals, not from the preview", () => {
    expect(summarize(filterCenters(NET, ALL))).toEqual({ centers: 3, mine: 1, activePeople: 20, withoutManager: 1 })
  })

  it("reads a group, missing or searched", () => {
    expect(groupOf(NET[1], "coordinator")).toEqual(group({ role: "coordinator" }))
    expect(groupSize(group({ role: "volunteer", total: 40 }))).toBe(40)
    expect(groupSize(group({ role: "volunteer", total: 40, matched: 3 }))).toBe(3)
  })

  it("builds initials", () => {
    expect(initials("Andrea Villalobos Ruiz")).toBe("AV")
    expect(initials("coord-a")).toBe("C")
    expect(initials(null)).toBe("?")
  })
})

describe("admin nav highlight (Fase 38)", () => {
  it("marks only the most specific entry", async () => {
    const { ADMIN_ITEMS, isAdminItemActive } = await import("@/lib/nav-config")
    const active = (path: string) => ADMIN_ITEMS.filter((i) => isAdminItemActive(path, i)).map((i) => i.labelKey)
    expect(active("/dashboard/centers/map")).toEqual(["center_map"])
    expect(active("/dashboard/centers")).toEqual(["centers"])
    expect(active("/dashboard/admin/users")).toEqual(["users"])
  })
})
