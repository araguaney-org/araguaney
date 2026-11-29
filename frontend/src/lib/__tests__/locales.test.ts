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

/* Portugués (pt-BR): desde la Fase 34 existe en todo el sitio público, igual
 * que el español y el inglés. Estas pruebas fijan que ninguna ruta se quede
 * sin su versión y que los slugs no choquen entre sí. */

function keyPaths(value: unknown, prefix = ""): string[] {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value).flatMap(([k, v]) => keyPaths(v, `${prefix}.${k}`))
  }
  return [prefix]
}

describe("pt-BR", () => {
  it("the panel dictionary has exactly the keys of the Spanish one", () => {
    // Una clave faltante es un texto vacío en el panel; una de más, una que
    // nadie mantiene.
    expect(keyPaths(pt)).toEqual(keyPaths(es))
  })

  it("every public route exists in Portuguese", () => {
    const withoutPt = ROUTE_KEYS.filter((k) => !routeLocales(k).includes("pt"))
    expect(withoutPt).toEqual([])
  })

  it("routes resolve both ways", () => {
    expect(localizedPath("terminos", "pt")).toBe("/pt/termos")
    expect(localizedPath("unirse", "pt")).toBe("/pt/participar")
    expect(resolveSlug("pt", "participar/confirmar")).toBe("unirse/confirmar")
  })

  it("the pages that used to fall back to Spanish now have their own URL", () => {
    expect(localizedPath("", "pt")).toBe("/pt")
    expect(localizedPath("glosario", "pt")).toBe("/pt/glossario")
    expect(localizedPath("necesidades/equipo-de-rescate", "pt")).toBe("/pt/necessidades/equipamento-de-resgate")
    expect(localizedPath("escenarios/inundaciones", "pt")).toBe("/pt/cenarios/enchentes")
    expect(resolveSlug("pt", "contato")).toBe("contacto")
  })

  it("no Portuguese slug collides with another route", () => {
    // Un slug puede repetirse entre idiomas de la misma ruta (/guias en
    // español y en portugués), nunca entre dos rutas distintas.
    for (const key of ROUTE_KEYS) {
      const pt = ROUTE_SLUGS[key].pt as string
      const owners = ROUTE_KEYS.filter((k) => Object.values(ROUTE_SLUGS[k]).includes(pt))
      expect(owners).toEqual([key])
    }
  })
})
