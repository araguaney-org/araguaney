import { describe, expect, it } from "vitest"

import { filterCenters, groupByCountry, initials, normalize, splitByRole, summarize } from "@/lib/center-map"
import type { CenterMapCenter } from "@/types"

function center(over: Partial<CenterMapCenter>): CenterMapCenter {
  return {
    id: over.id ?? "c",
    name: "Centro",
    state_name: null,
    country_code: "MX",
    is_active: true,
    is_demo: false,
    can_manage: true,
    managers: [{ id: "m", name: "Lucía Ortega" }],
    people: [],
    ...over,
  }
}

const NET: CenterMapCenter[] = [
  center({
    id: "a",
    name: "Coyoacán",
    people: [
      { id: "1", name: "Andrea Villalobos", center_role: "coordinator", is_active: true },
      { id: "2", name: "Diego Cárdenas", center_role: "volunteer", is_active: true },
      { id: "3", name: "Emilio Garza", center_role: "volunteer", is_active: false },
    ],
  }),
  center({ id: "b", name: "Guadalajara", can_manage: false, managers: [{ id: "r", name: "Ramiro Salas" }] }),
  center({ id: "c", name: "Puebla", is_active: false }),
  center({ id: "d", name: "Houston", country_code: "US", can_manage: false, managers: [] }),
]

const ALL = { scope: "all", includeInactive: false, query: "" } as const

describe("center map (Fase 38)", () => {
  it("hides inactive centers unless asked", () => {
    expect(filterCenters(NET, ALL).map((c) => c.id)).toEqual(["a", "b", "d"])
    expect(filterCenters(NET, { ...ALL, includeInactive: true }).map((c) => c.id)).toEqual(["a", "b", "c", "d"])
  })

  it("narrows to the centers the person runs", () => {
    expect(filterCenters(NET, { ...ALL, scope: "mine" }).map((c) => c.id)).toEqual(["a"])
  })

  it("searches centers, managers and people without caring about accents", () => {
    expect(filterCenters(NET, { ...ALL, query: "cardenas" }).map((c) => c.id)).toEqual(["a"])
    expect(filterCenters(NET, { ...ALL, query: "RAMIRO" }).map((c) => c.id)).toEqual(["b"])
    expect(filterCenters(NET, { ...ALL, query: "hous" }).map((c) => c.id)).toEqual(["d"])
    expect(normalize("  Lucía ")).toBe("lucia")
  })

  it("groups by country keeping the server's order", () => {
    const groups = groupByCountry(filterCenters(NET, ALL))
    expect(groups.map((g) => [g.countryCode, g.centers.map((c) => c.id)])).toEqual([
      ["MX", ["a", "b"]],
      ["US", ["d"]],
    ])
  })

  it("counts what the header shows", () => {
    expect(summarize(filterCenters(NET, ALL))).toEqual({ centers: 3, mine: 1, activePeople: 2, withoutManager: 1 })
  })

  it("splits people by role and builds initials", () => {
    const { coordinators, volunteers } = splitByRole(NET[0].people)
    expect(coordinators.map((p) => p.id)).toEqual(["1"])
    expect(volunteers.map((p) => p.id)).toEqual(["2", "3"])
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
