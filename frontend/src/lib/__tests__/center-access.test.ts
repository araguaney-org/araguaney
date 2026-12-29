import { describe, expect, it } from "vitest"

import { canManage, managerErrorKey, operableCenters } from "@/lib/center-access"

describe("center access (Fase 37)", () => {
  it("reads a missing flag as manageable, for an older backend", () => {
    expect(canManage({})).toBe(true)
    expect(canManage({ can_manage: true })).toBe(true)
    expect(canManage({ can_manage: false })).toBe(false)
  })

  it("offers only the centers the person runs as a target", () => {
    const centers = [
      { id: "a", can_manage: true },
      { id: "b", can_manage: false },
      { id: "c" },
    ]
    expect(operableCenters(centers).map((c) => c.id)).toEqual(["a", "c"])
  })

  it("maps backend codes to messages", () => {
    expect(managerErrorKey("MANAGER_NOT_FOUND")).toBe("not_found")
    expect(managerErrorKey("LAST_MANAGER")).toBe("last_manager")
    expect(managerErrorKey("CENTER_NOT_ASSIGNED")).toBe("not_assigned")
    expect(managerErrorKey(null)).toBe("generic")
    expect(managerErrorKey("RATE_LIMITED")).toBe("generic")
  })
})
