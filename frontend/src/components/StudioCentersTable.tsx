"use client"

import { Fragment, useState, useTransition } from "react"
import { CenterManagers, type CenterManagersLabels } from "@/components/CenterManagers"
import { setCenterDemoAction, type StudioCenter } from "@/lib/studio-actions"
import { demoCountLabel, nextDemoValue, replaceCenter } from "@/lib/demo-centers"
import { countryName, flagEmoji } from "@/lib/countries"

export interface StudioCentersLabels {
  empty: string
  col_center: string
  col_country: string
  col_boxes: string
  col_users: string
  col_status: string
  col_demo: string
  active: string
  inactive: string
  toggle_on: string
  toggle_off: string
  saving: string
  demo_count_one: string
  demo_count_other: string
  error: string
}

interface StudioCentersTableProps {
  initial: StudioCenter[]
  labels: StudioCentersLabels
  /** Responsables de cada centro (Fase 37): la plataforma asigna cualquiera. */
  managerLabels: CenterManagersLabels
}

/* Lista de centros con el interruptor "Centro de demostración".
 *
 * La fila se actualiza con lo que responde el servidor, no con lo que se pidió:
 * si el cambio falla, el interruptor vuelve solo a la verdad. */
export function StudioCentersTable({ initial, labels, managerLabels }: StudioCentersTableProps) {
  const [rows, setRows] = useState<StudioCenter[]>(initial)
  const [openId, setOpenId] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
        {labels.empty}
      </div>
    )
  }

  function toggle(center: StudioCenter) {
    setError(null)
    setPendingId(center.id)
    startTransition(async () => {
      const result = await setCenterDemoAction(center.id, nextDemoValue(center))
      if (result.ok) {
        setRows((current) => replaceCenter(current, result.center))
      } else {
        setError(labels.error)
      }
      setPendingId(null)
    })
  }

  const summary = demoCountLabel(rows, { one: labels.demo_count_one, other: labels.demo_count_other })

  return (
    <div className="space-y-3">
      {summary && <p className="text-xs font-medium text-amber-700">{summary}</p>}
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-2 font-medium">{labels.col_center}</th>
              <th className="hidden px-4 py-2 font-medium sm:table-cell">{labels.col_country}</th>
              <th className="hidden px-4 py-2 text-right font-medium sm:table-cell">{labels.col_boxes}</th>
              <th className="hidden px-4 py-2 text-right font-medium md:table-cell">{labels.col_users}</th>
              <th className="hidden px-4 py-2 font-medium md:table-cell">{labels.col_status}</th>
              <th className="px-4 py-2 font-medium">{labels.col_demo}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.map((c) => {
              const saving = pendingId === c.id
              return (
                <Fragment key={c.id}>
                <tr className={c.is_demo ? "bg-amber-50/60" : undefined}>
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    <button
                      type="button"
                      className="text-left hover:underline"
                      aria-expanded={openId === c.id}
                      onClick={() => setOpenId((id) => (id === c.id ? null : c.id))}
                    >
                      {c.name}
                    </button>
                  </td>
                  <td className="hidden px-4 py-3 text-zinc-600 sm:table-cell">
                    {c.country_code ? `${flagEmoji(c.country_code)} ${countryName(c.country_code)}` : "—"}
                  </td>
                  <td className="hidden px-4 py-3 text-right tabular-nums text-zinc-600 sm:table-cell">
                    {c.sealed_boxes}
                  </td>
                  <td className="hidden px-4 py-3 text-right tabular-nums text-zinc-600 md:table-cell">
                    {c.users}
                  </td>
                  <td className="hidden px-4 py-3 text-zinc-600 md:table-cell">
                    {c.is_active ? labels.active : labels.inactive}
                  </td>
                  <td className="px-4 py-3">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        role="switch"
                        className="h-4 w-4 accent-amber-600"
                        checked={c.is_demo}
                        disabled={saving}
                        aria-checked={c.is_demo}
                        aria-label={`${labels.col_demo}: ${c.name}`}
                        title={c.is_demo ? labels.toggle_off : labels.toggle_on}
                        onChange={() => toggle(c)}
                      />
                      <span className="text-xs text-zinc-500">
                        {saving ? labels.saving : c.is_demo ? labels.toggle_off : labels.toggle_on}
                      </span>
                    </label>
                  </td>
                </tr>
                {openId === c.id && (
                  <tr>
                    <td colSpan={6} className="px-4 pb-4">
                      <CenterManagers centerId={c.id} scope="studio" canEdit labels={managerLabels} tone="studio" />
                    </td>
                  </tr>
                )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
