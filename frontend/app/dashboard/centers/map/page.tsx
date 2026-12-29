import { auth } from "@/auth"
import { redirect } from "next/navigation"

import { CenterMapView } from "@/components/CenterMapView"
import { apiFetch } from "@/lib/api"
import { getDictionary, getLocale } from "@/lib/i18n"
import type { CenterMapCenter } from "@/types"

/* Mapa de centros (Fase 38): toda la red en modo consulta.
 *
 * Una sola llamada trae centros, responsables y gente; los filtros corren en
 * el navegador sobre esa respuesta. Desde aquí no se cambia nada: operar un
 * centro sigue en Centros y en Equipo, con sus propias reglas. */
export default async function CenterMapPage() {
  const session = await auth()
  if (!session) redirect("/login")
  if (session.centerRole !== "national_admin") redirect("/dashboard")

  const locale = await getLocale()
  const dict = await getDictionary(locale)
  const t = dict.dashboard.center_map

  let centers: CenterMapCenter[] | null = null
  try {
    centers = await apiFetch<CenterMapCenter[]>("/v1/centers/map", { token: session.accessToken })
  } catch {
    centers = null
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-2xl font-semibold text-tx">{t.title}</h1>
        <p className="text-sm text-mut">{t.subtitle}</p>
      </div>
      {centers === null ? (
        <div className="rounded-xl bg-dRejB p-4 text-sm text-dRejT" role="alert">
          {t.error}
        </div>
      ) : (
        <CenterMapView centers={centers} currentUserId={session.userId} />
      )}
    </div>
  )
}
