import { describe, expect, it } from "vitest"

import { countLabel, pluralWord } from "../plural"

/* "1 cajas" y "1 unidades" se veían en la página pública de cada campaña y en
 * /necesidades. La forma depende de la cantidad: uno va en singular, todo lo
 * demás (cero incluido) en plural. */

const BOX = { one: "caja", other: "cajas" }

describe("pluralWord", () => {
  it("uses the singular for exactly one", () => {
    expect(pluralWord(1, BOX)).toBe("caja")
  })

  it("uses the plural for zero and for more than one", () => {
    expect(pluralWord(0, BOX)).toBe("cajas")
    expect(pluralWord(2, BOX)).toBe("cajas")
    expect(pluralWord(1500, BOX)).toBe("cajas")
  })
})

describe("countLabel", () => {
  it("joins the formatted number and the right form", () => {
    expect(countLabel(1, BOX)).toBe("1 caja")
    expect(countLabel(3, { one: "unidad", other: "unidades" })).toBe("3 unidades")
  })

  it("formats thousands with the given locale", () => {
    expect(countLabel(1500, BOX, "es-MX")).toBe("1,500 cajas")
  })
})
