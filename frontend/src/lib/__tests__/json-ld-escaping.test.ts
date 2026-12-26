import { describe, expect, it } from "vitest"

import { serializeJsonLd } from "@/lib/json-ld"

// El JSON-LD va dentro de <script>. `JSON.stringify` no escapa `</script>`, así
// que un nombre de campaña con esa secuencia cerraba el script y ejecutaba
// código en la página pública. Lo escribe la administración nacional, pero lo lee
// cualquiera, incluida una superadmin con sesión en el mismo origen.
describe("serializeJsonLd", () => {
  const hostile = '</script><script>alert(1)</script><!-- & \u2028\u2029'

  it("never emits a raw `<` that could close the script", () => {
    const out = serializeJsonLd({ name: hostile })
    expect(out).not.toMatch(/</)
    expect(out).not.toMatch(/>/)
    expect(out).not.toMatch(/&/)
    expect(out).not.toMatch(/[\u2028\u2029]/)
  })

  it("still parses back to exactly the same data", () => {
    const data = { "@type": "Event", name: hostile, nested: [{ text: "a < b & c > d" }] }
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data)
  })
})
