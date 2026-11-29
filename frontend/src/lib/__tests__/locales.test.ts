import { describe, expect, it } from "vitest"

import es from "../../dictionaries/es.json"
import pt from "../../dictionaries/pt.json"
import {
  localizedPath,
  resolveSlug,
  routeLocales,
  ROUTE_KEYS,
  ROUTE_SLUGS,
} from "@/lib/routes"

/* Portugués (pt-BR): existe en el panel y en las páginas que enlaza la app
 * nativa, no en todo el sitio. Estas pruebas fijan esa frontera. */

function keyPaths(value: unknown, prefix = ""): string[] {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value).flatMap(([k, v]) => keyPaths(v, `${prefix}.${k}`))
  }
  return [prefix]
}

const PT_ROUTES = [
  "terminos",
  "aviso-de-privacidad",
  "terminos-de-donacion",
  "politica-de-aceptacion",
  "registrar-centro",
  "registrar-centro/confirmar",
  "unirse",
  "unirse/confirmar",
  "donar/confirmar",
] as const

describe("pt-BR", () => {
  it("the panel dictionary has exactly the keys of the Spanish one", () => {
    // Una clave faltante es un texto vacío en el panel; una de más, una que
    // nadie mantiene.
    expect(keyPaths(pt)).toEqual(keyPaths(es))
  })

  it("exists exactly on the pages the native app links to", () => {
    const withPt = ROUTE_KEYS.filter((k) => routeLocales(k).includes("pt"))
    expect([...withPt].sort()).toEqual([...PT_ROUTES].sort())
  })

  it("routes resolve both ways", () => {
    expect(localizedPath("terminos", "pt")).toBe("/pt/termos")
    expect(localizedPath("unirse", "pt")).toBe("/pt/participar")
    expect(resolveSlug("pt", "participar/confirmar")).toBe("unirse/confirmar")
  })

  it("a page without Portuguese links to its Spanish version", () => {
    expect(localizedPath("guias", "pt")).toBe("/guias")
    expect(localizedPath("", "pt")).toBe("/")
  })

  it("no Portuguese slug collides with another route", () => {
    const slugs = ROUTE_KEYS.flatMap((k) =>
      Object.values(ROUTE_SLUGS[k]).filter((s): s is string => s !== undefined && s !== ""),
    )
    const ptSlugs = PT_ROUTES.map((k) => ROUTE_SLUGS[k].pt as string)
    for (const s of ptSlugs) {
      expect(slugs.filter((x) => x === s)).toHaveLength(1)
    }
  })
})
