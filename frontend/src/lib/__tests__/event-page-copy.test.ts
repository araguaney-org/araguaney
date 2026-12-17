import { describe, expect, it } from "vitest"

import { EVENT_PAGE_COPY } from "@/lib/event-page-copy"
import { LOCALES } from "@/lib/routes"

/* La página de una campaña enseña prioridades, nunca inventario: lo ya reunido
 * en cajas selladas se leía como lista de compras y exponía la operación de los
 * centros. Estas pruebas impiden que el texto del inventario vuelva. */

function allText(locale: (typeof LOCALES)[number]): string {
  const copy = EVENT_PAGE_COPY[locale]
  return JSON.stringify({ ...copy, whatToDonateTitle: copy.whatToDonateTitle("X") })
}

describe("EVENT_PAGE_COPY", () => {
  it.each(LOCALES)("has no collected-stock keys (%s)", (locale) => {
    const keys = Object.keys(EVENT_PAGE_COPY[locale])
    expect(keys.filter((k) => /collected|boxes|units/i.test(k))).toEqual([])
  })

  it.each(LOCALES)("never points the reader to what was already collected (%s)", (locale) => {
    expect(allText(locale)).not.toMatch(
      /ya se reuni|already (been )?collected|já (foi )?arrecadad|cajas selladas|sealed boxes|caixas lacradas/i,
    )
  })

  it.each(LOCALES)("has a line for campaigns without priorities (%s)", (locale) => {
    expect(EVENT_PAGE_COPY[locale].prioritiesEmpty.length).toBeGreaterThan(20)
  })
})
