import { describe, expect, it } from "vitest"

import { localizedPath, resolveSlug } from "@/lib/routes"

/* El QR impreso en un centro apunta a /unirse?t=… y el correo de confirmación
 * a /unirse/confirmar?token=…: si alguna de las dos dejara de resolver, los
 * carteles ya pegados quedarían rotos sin que nadie lo note. */
describe("join routes", () => {
  it("resolve in both languages", () => {
    expect(localizedPath("unirse", "es")).toBe("/unirse")
    expect(localizedPath("unirse", "en")).toBe("/en/join")
    expect(localizedPath("unirse/confirmar", "es")).toBe("/unirse/confirmar")
    expect(localizedPath("unirse/confirmar", "en")).toBe("/en/join/confirm")
    expect(resolveSlug("es", "unirse")).toBe("unirse")
    expect(resolveSlug("en", "join/confirm")).toBe("unirse/confirmar")
  })
})
