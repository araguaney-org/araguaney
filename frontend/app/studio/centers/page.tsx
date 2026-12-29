import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { StudioCentersTable } from "@/components/StudioCentersTable"
import { listStudioCentersAction } from "@/lib/studio-actions"
import { getLocale, getDictionary } from "@/lib/i18n"

/* Centros de la plataforma y su marca de demostración.
 *
 * Un centro de demostración sigue operando y conserva sus datos (sirven para
 * capturas y para el video), pero queda fuera de toda cifra que cruce centros:
 * el panel público, los totales nacionales, los reportes y la lista de centros
 * para donar. Lo marca solo el superadmin; el layout de `/studio` ya lo exige y
 * esto es defensa en profundidad. */
export default async function StudioCentersPage() {
  const session = await auth()
  if (!session) redirect("/login")
  if (session.platformRole !== "superadmin") redirect("/dashboard")

  const locale = await getLocale()
  const dict = await getDictionary(locale)
  const t = dict.studio.centers
  const m = dict.dashboard.centers

  const centers = await listStudioCentersAction()

  return (
    <div className="max-w-5xl">
      <div className="mb-4">
        <h1 className="text-2xl font-semibold text-zinc-900">{t.title}</h1>
        <p className="mt-0.5 text-sm text-zinc-500">{t.subtitle}</p>
      </div>

      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
        {t.explainer}
      </div>

      {centers === null ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
          {t.unavailable}
        </div>
      ) : (
        <StudioCentersTable
          initial={centers}
          labels={{
            empty: t.empty,
            col_center: t.col_center,
            col_country: t.col_country,
            col_boxes: t.col_boxes,
            col_users: t.col_users,
            col_status: t.col_status,
            col_demo: t.col_demo,
            active: t.active,
            inactive: t.inactive,
            toggle_on: t.toggle_on,
            toggle_off: t.toggle_off,
            saving: t.saving,
            demo_count_one: t.demo_count_one,
            demo_count_other: t.demo_count_other,
            error: t.error,
          }}
          managerLabels={{
            title: m.managers_title,
            hint: m.managers_hint,
            empty: m.managers_empty,
            add_placeholder: m.managers_add_placeholder,
            add: m.managers_add,
            remove: m.managers_remove,
            loading: dict.dashboard.common.loading,
            error_not_found: m.managers_error_not_found,
            error_last_manager: m.managers_error_last_manager,
            error_not_assigned: m.managers_error_not_assigned,
            error_generic: m.managers_error_generic,
          }}
        />
      )}
    </div>
  )
}
