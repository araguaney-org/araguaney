/* Mapa de centros (Fase 38): filtros, agrupación y conteos.
 *
 * Lógica pura, fuera del componente, para probarla sin DOM. El servidor ya
 * entrega los centros ordenados por país y nombre, y la gente por rol y
 * nombre; aquí solo se filtra y se agrupa sin cambiar ese orden. */

import type { CenterMapCenter, CenterMapPerson } from "@/types"

export type MapScope = "all" | "mine"

export interface MapFilter {
  scope: MapScope
  includeInactive: boolean
  query: string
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

/** Sin acentos ni mayúsculas: «Lucia» encuentra a «Lucía». */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim()
}

function haystack(center: CenterMapCenter): string {
  return normalize(
    [
      center.name,
      center.state_name ?? "",
      ...center.managers.map((m) => m.name ?? ""),
      ...center.people.map((p) => p.name ?? ""),
    ].join(" "),
  )
}

export function filterCenters(centers: readonly CenterMapCenter[], filter: MapFilter): CenterMapCenter[] {
  const q = normalize(filter.query)
  return centers.filter(
    (c) =>
      (filter.scope === "all" || c.can_manage) &&
      (filter.includeInactive || c.is_active) &&
      (!q || haystack(c).includes(q)),
  )
}

/** Agrupa por país conservando el orden en que llegan. */
export function groupByCountry(centers: readonly CenterMapCenter[]): CountryGroup[] {
  const groups: CountryGroup[] = []
  for (const center of centers) {
    const last = groups[groups.length - 1]
    if (last && last.countryCode === center.country_code) {
      last.centers.push(center)
    } else {
      groups.push({ countryCode: center.country_code, centers: [center] })
    }
  }
  return groups
}

export function summarize(centers: readonly CenterMapCenter[]): MapSummary {
  return {
    centers: centers.length,
    mine: centers.filter((c) => c.can_manage).length,
    activePeople: centers.reduce((n, c) => n + c.people.filter((p) => p.is_active).length, 0),
    withoutManager: centers.filter((c) => c.managers.length === 0).length,
  }
}

export function splitByRole(people: readonly CenterMapPerson[]): {
  coordinators: CenterMapPerson[]
  volunteers: CenterMapPerson[]
} {
  return {
    coordinators: people.filter((p) => p.center_role === "coordinator"),
    volunteers: people.filter((p) => p.center_role === "volunteer"),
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
