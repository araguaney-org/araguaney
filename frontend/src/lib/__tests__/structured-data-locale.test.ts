import { describe, expect, it } from "vitest"

import { organizationSchema, softwareApplicationSchema } from "@/lib/structured-data"
import { LOCALES } from "@/lib/routes"

/* Los datos estructurados de la home y de /nosotros hablan el idioma de la
 * página. Antes la organización se describía en español en las tres. */

describe("localized structured data", () => {
  it("describes the organization in the page language", () => {
    expect(organizationSchema("pt").description).toContain("centros de coleta")
    expect(organizationSchema("en").description).toContain("collection centers")
    expect(organizationSchema("es").description).toContain("centros de acopio")
  })

  it("points the contact to the page in the same language", () => {
    const contact = (locale: (typeof LOCALES)[number]) =>
      (organizationSchema(locale).contactPoint as { url: string }).url
    expect(contact("pt")).toMatch(/\/pt\/contato$/)
    expect(contact("en")).toMatch(/\/en\/contact$/)
    expect(contact("es")).toMatch(/\/contacto$/)
  })

  it("lists the same topics in every language", () => {
    const sizes = LOCALES.map((l) => (organizationSchema(l).knowsAbout as string[]).length)
    expect(new Set(sizes).size).toBe(1)
  })

  it("declares the software description language", () => {
    expect(softwareApplicationSchema("pt").inLanguage).toBe("pt-BR")
    expect(softwareApplicationSchema("pt").description).toContain("centros de coleta")
  })
})
