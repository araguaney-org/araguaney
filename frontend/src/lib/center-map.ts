/* Mapa de centros (Fase 38): filtros, agrupación y conteos.
 *
 * Lógica pura, fuera del componente, para probarla sin DOM. El servidor ya
 * entrega los centros ordenados por país y nombre, con las cifras de cada
 * grupo y solo un adelanto de su gente; la búsqueda también corre allá, porque
 * el navegador ya no tiene todos los nombres. Aquí se filtra lo que no cuesta
 * nada filtrar (míos, inactivos) y se agrupa sin cambiar el orden. */

import type { CenterMapCenter, CenterMapGroup, CenterMapRole } from "@/types"

export type MapScope = "all" | "mine"

/** Lo que cabe en una caja antes del «+N más»; igual que el backend. */
export const PREVIEW_PER_GROUP = 6
/** Cuántas personas trae cada «Cargar más». */
export const PEOPLE_PAGE_SIZE = 50
/** Una búsqueda más corta no se manda: el backend la ignoraría igual. */
export const MIN_QUERY = 2

export interface MapFilter {
  scope: MapScope
  includeInactive: boolean
}

export interface CountryGroup {
  countryCode: string | null
  centers: CenterMapCenter[]
}

export interface MapSummary {
  centers: number
  mine: number
  activePeople: number
  withoutManager: number
}

/** Lo que se manda como `q`: recortado, o nada si es demasiado corto. */
export function searchTerm(query: string): string | null {
  const term = query.trim().slice(0, 100)
  return term.length >= MIN_QUERY ? term : null
}

export function filterCenters(centers: readonly CenterMapCenter[], filter: MapFilter): CenterMapCenter[] {
  return centers.filter((c) => (filter.scope === "all" || c.can_manage) && (filter.includeInactive || c.is_active))
}

/** Agrupa por país conservando el orden en que llegan. */
export function groupByCountry(centers: readonly CenterMapCenter[]): CountryGroup[] {
  const groups: CountryGroup[] = []
  for (const center of centers) {
    const code = center.country_code?.toUpperCase() ?? null
    const last = groups[groups.length - 1]
    if (last && last.countryCode === code) {
      last.centers.push(center)
    } else {
      groups.push({ countryCode: code, centers: [center] })
    }
  }
  return groups
}

export function groupOf(center: CenterMapCenter, role: CenterMapRole): CenterMapGroup {
  return (
    center.groups.find((g) => g.role === role) ?? { role, total: 0, active: 0, matched: null, preview: [] }
  )
}

/** Cuántas personas tiene el grupo en lo que se está viendo: las que
 * coinciden si hay búsqueda, todas si no. */
export function groupSize(group: CenterMapGroup): number {
  return group.matched ?? group.total
}

export function summarize(centers: readonly CenterMapCenter[]): MapSummary {
  return {
    centers: centers.length,
    mine: centers.filter((c) => c.can_manage).length,
    activePeople: centers.reduce((n, c) => n + c.groups.reduce((m, g) => m + g.active, 0), 0),
    withoutManager: centers.filter((c) => c.managers.length === 0).length,
  }
}

/** Dos iniciales para el avatar; «?» si la cuenta no tiene nombre. */
export function initials(name: string | null): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (!words.length) return "?"
  return words
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
}
