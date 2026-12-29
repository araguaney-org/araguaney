"use server"

/* Quién lleva cada centro (Fase 37).
 *
 * Dos puertas al mismo servicio: la administración nacional entra por
 * `/v1/centers/{id}/managers` y la plataforma por `/v1/studio/centers/{id}/managers`.
 * Las acciones devuelven un resultado en vez de lanzar: un error que cruza el
 * límite de una server action pierde su `code`, y la pantalla lo necesita para
 * decir qué pasó. */

import { auth } from "@/auth"
import { ApiError, apiFetch } from "@/lib/api"
import type { CenterManager } from "@/types"

export type ManagerScope = "dashboard" | "studio"

export type ManagersResult =
  | { ok: true; managers: CenterManager[] }
  | { ok: false; code: string | null }

function base(scope: ManagerScope, centerId: string): string {
  const prefix = scope === "studio" ? "/v1/studio/centers" : "/v1/centers"
  return `${prefix}/${encodeURIComponent(centerId)}/managers`
}

async function run(path: string, init: { method?: string; body?: string } = {}): Promise<ManagersResult> {
  const session = await auth()
  try {
    const managers = await apiFetch<CenterManager[]>(path, { ...init, token: session?.accessToken })
    return { ok: true, managers }
  } catch (err) {
    return { ok: false, code: err instanceof ApiError ? (err.code ?? null) : null }
  }
}

export async function listCenterManagersAction(scope: ManagerScope, centerId: string): Promise<ManagersResult> {
  return run(base(scope, centerId))
}

export async function assignCenterManagerAction(
  scope: ManagerScope,
  centerId: string,
  email: string,
): Promise<ManagersResult> {
  return run(base(scope, centerId), { method: "POST", body: JSON.stringify({ email: email.trim() }) })
}

export async function removeCenterManagerAction(
  scope: ManagerScope,
  centerId: string,
  userId: string,
): Promise<ManagersResult> {
  return run(`${base(scope, centerId)}/${encodeURIComponent(userId)}`, { method: "DELETE" })
}
