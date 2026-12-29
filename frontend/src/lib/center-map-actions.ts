"use server"

/* Mapa de centros (Fase 38): lo que el navegador pide después de la primera
 * carga. Devuelven un resultado en vez de lanzar: un error que cruza el límite
 * de una server action pierde su forma, y la pantalla solo necesita saber si
 * salió bien. */

import { auth } from "@/auth"
import { apiFetch } from "@/lib/api"
import type { CenterMapCenter, CenterMapRole, CenterPeoplePage } from "@/types"

export type MapResult = { ok: true; centers: CenterMapCenter[] } | { ok: false }
export type PeopleResult = { ok: true; page: CenterPeoplePage } | { ok: false }

export async function searchCenterMapAction(query: string | null): Promise<MapResult> {
  const session = await auth()
  const qs = query ? `?q=${encodeURIComponent(query)}` : ""
  try {
    const centers = await apiFetch<CenterMapCenter[]>(`/v1/centers/map${qs}`, { token: session?.accessToken })
    return { ok: true, centers }
  } catch {
    return { ok: false }
  }
}

export async function loadCenterPeopleAction(
  centerId: string,
  role: CenterMapRole,
  query: string | null,
  offset: number,
  limit: number,
): Promise<PeopleResult> {
  const session = await auth()
  const params = new URLSearchParams({ role, offset: String(offset), limit: String(limit) })
  if (query) params.set("q", query)
  try {
    const page = await apiFetch<CenterPeoplePage>(
      `/v1/centers/${encodeURIComponent(centerId)}/people?${params.toString()}`,
      { token: session?.accessToken },
    )
    return { ok: true, page }
  } catch {
    return { ok: false }
  }
}
