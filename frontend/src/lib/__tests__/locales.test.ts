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

/* Portugués (pt-BR): existe en el panel, en las páginas que enlaza la app
 * nativa y, desde la Fase 33, en todas las guías. No en el resto del sitio.
 * Estas pruebas fijan esa frontera. */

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

const GUIDE_ROUTES = ROUTE_KEYS.filter((k) => k === "guias" || k.startsWith("guias/"))

describe("pt-BR", () => {
  it("the panel dictionary has exactly the keys of the Spanish one", () => {
    // Una clave faltante es un texto vacío en el panel; una de más, una que
    // nadie mantiene.
    expect(keyPaths(pt)).toEqual(keyPaths(es))
  })

  it("exists exactly on the pages the native app links to and on the guides", () => {
    const withPt = ROUTE_KEYS.filter((k) => routeLocales(k).includes("pt"))
    expect([...withPt].sort()).toEqual([...PT_ROUTES, ...GUIDE_ROUTES].sort())
  })

  it("routes resolve both ways", () => {
    expect(localizedPath("terminos", "pt")).toBe("/pt/termos")
    expect(localizedPath("unirse", "pt")).toBe("/pt/participar")
    expect(resolveSlug("pt", "participar/confirmar")).toBe("unirse/confirmar")
  })

  it("a page without Portuguese links to its Spanish version", () => {
    expect(localizedPath("glosario", "pt")).toBe("/glosario")
    expect(localizedPath("", "pt")).toBe("/")
  })

  it("no Portuguese slug collides with another route", () => {
    // Un slug puede repetirse entre idiomas de la misma ruta (/guias en
    // español y en portugués), nunca entre dos rutas distintas.
    for (const key of [...PT_ROUTES, ...GUIDE_ROUTES]) {
      const pt = ROUTE_SLUGS[key].pt as string
      const owners = ROUTE_KEYS.filter((k) => Object.values(ROUTE_SLUGS[k]).includes(pt))
      expect(owners).toEqual([key])
    }
  })
})
