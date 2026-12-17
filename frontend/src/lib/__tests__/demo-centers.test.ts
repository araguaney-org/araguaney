import { describe, expect, it } from "vitest"
import fs from "node:fs"
import path from "node:path"

import es from "../../dictionaries/es.json"
import en from "../../dictionaries/en.json"
import pt from "../../dictionaries/pt.json"
import { demoCountLabel, nextDemoValue, replaceCenter } from "../demo-centers"
import { STUDIO_NAV_ITEMS } from "../nav-config"

/* El interruptor de `/studio/centers`.
 *
 * Marcar un centro como de demostración lo saca de las cifras públicas y
 * nacionales. Lo que se fija aquí es que la pantalla refleje lo que respondió
 * el servidor, que el interruptor pida siempre el cambio contrario y que la
 * sección se pueda encontrar en los dos menús y en los tres idiomas. */

const rows = [
  { id: "a", name: "Real", is_demo: false },
  { id: "b", name: "QA", is_demo: true },
]

describe("centros de demostración", () => {
  it("replaces the toggled center without mutating the list", () => {
    const updated = { id: "a", name: "Real", is_demo: true }
    const next = replaceCenter(rows, updated)

    expect(next).not.toBe(rows)
    expect(next.map((r) => r.is_demo)).toEqual([true, true])
    expect(rows[0].is_demo).toBe(false)
  })

  it("the toggle always asks for the opposite value", () => {
    expect(nextDemoValue(rows[0])).toBe(true)
    expect(nextDemoValue(rows[1])).toBe(false)
  })

  it("counts demo centers in singular and plural, and says nothing with none", () => {
    const labels = { one: "1 demo", other: "{count} demos" }
    expect(demoCountLabel(rows, labels)).toBe("1 demo")
    expect(demoCountLabel(rows.map((r) => ({ ...r, is_demo: true })), labels)).toBe("2 demos")
    expect(demoCountLabel([rows[0]], labels)).toBe("")
  })

  it("the section is in the studio menu and its page exists", () => {
    expect(STUDIO_NAV_ITEMS.map((i) => i.href)).toContain("/studio/centers")
    expect(fs.existsSync(path.join(process.cwd(), "app", "studio", "centers", "page.tsx"))).toBe(true)
  })

  it("the three languages explain what a demo center is", () => {
    for (const dict of [es, en, pt]) {
      expect(dict.studio.nav.centers).toBeTruthy()
      expect(dict.studio.centers.explainer.length).toBeGreaterThan(40)
      expect(dict.studio.centers.toggle_on).toBeTruthy()
      expect(dict.dashboard.centers.demo_badge).toBeTruthy()
    }
  })
})
