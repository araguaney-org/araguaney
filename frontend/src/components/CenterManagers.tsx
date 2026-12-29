"use client"

/* Quién lleva un centro (Fase 37): la lista, agregar por correo y quitar.
 *
 * Lo usan `/dashboard/centers` (la administración nacional) y `/studio/centers`
 * (la plataforma). Quien no lleva el centro solo ve la lista: la regla la
 * decide el backend y aquí solo se evita ofrecer lo que va a rechazar. */

import { useEffect, useState } from "react"

import {
  assignCenterManagerAction,
  listCenterManagersAction,
  removeCenterManagerAction,
  type ManagerScope,
  type ManagersResult,
} from "@/lib/center-manager-actions"
import { managerErrorKey } from "@/lib/center-access"
import type { CenterManager } from "@/types"

export interface CenterManagersLabels {
  title: string
  hint: string
  empty: string
  add_placeholder: string
  add: string
  remove: string
  loading: string
  error_not_found: string
  error_last_manager: string
  error_not_assigned: string
  error_generic: string
}

interface CenterManagersProps {
  centerId: string
  scope: ManagerScope
  canEdit: boolean
  labels: CenterManagersLabels
  tone?: "dashboard" | "studio"
}

const TONES = {
  dashboard: {
    box: "rounded-lg border border-cardB bg-card p-3",
    title: "text-sm font-medium text-tx",
    muted: "text-xs text-mut",
    input: "flex-1 rounded border border-inpB bg-inp px-2 py-1 text-sm text-tx focus:outline-none",
    button: "rounded bg-[var(--gold)] px-3 py-1 text-xs font-medium text-[#3B2A00] disabled:opacity-50",
    link: "text-xs text-dRejT hover:underline disabled:opacity-50",
    error: "text-xs text-dRejT",
  },
  studio: {
    box: "rounded-lg border border-zinc-200 bg-white p-3",
    title: "text-sm font-medium text-zinc-900",
    muted: "text-xs text-zinc-500",
    input: "flex-1 rounded border border-zinc-300 px-2 py-1 text-sm text-zinc-900 focus:outline-none",
    button: "rounded bg-zinc-900 px-3 py-1 text-xs font-medium text-white disabled:opacity-50",
    link: "text-xs text-red-700 hover:underline disabled:opacity-50",
    error: "text-xs text-red-700",
  },
} as const

export function CenterManagers({ centerId, scope, canEdit, labels, tone = "dashboard" }: CenterManagersProps) {
  const c = TONES[tone]
  const [managers, setManagers] = useState<CenterManager[] | null>(null)
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const errorText = (code: string | null): string => {
    switch (managerErrorKey(code)) {
      case "not_found":
        return labels.error_not_found
      case "last_manager":
        return labels.error_last_manager
      case "not_assigned":
        return labels.error_not_assigned
      default:
        return labels.error_generic
    }
  }

  const apply = (result: ManagersResult): boolean => {
    if (result.ok) {
      setManagers(result.managers)
      setError(null)
      return true
    }
    setError(errorText(result.code))
    return false
  }

  useEffect(() => {
    let alive = true
    listCenterManagersAction(scope, centerId).then((result) => {
      if (!alive) return
      if (result.ok) setManagers(result.managers)
      else setError(errorText(result.code))
    })
    return () => {
      alive = false
    }
    // errorText depende de labels, que no cambian mientras la fila está abierta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, centerId])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setBusy(true)
    if (apply(await assignCenterManagerAction(scope, centerId, email))) setEmail("")
    setBusy(false)
  }

  async function handleRemove(userId: string) {
    setBusy(true)
    apply(await removeCenterManagerAction(scope, centerId, userId))
    setBusy(false)
  }

  return (
    <div className={c.box}>
      <p className={c.title}>{labels.title}</p>
      <p className={`${c.muted} mb-2`}>{labels.hint}</p>
      {managers === null && !error && <p className={c.muted}>{labels.loading}</p>}
      {managers !== null && managers.length === 0 && <p className={c.muted}>{labels.empty}</p>}
      {managers !== null && managers.length > 0 && (
        <ul className="mb-2 space-y-1">
          {managers.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-2">
              <span className={c.title}>{m.full_name ?? "—"}</span>
              {canEdit && (
                <button type="button" className={c.link} disabled={busy} onClick={() => handleRemove(m.id)}>
                  {labels.remove}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canEdit && (
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={labels.add_placeholder}
            aria-label={labels.add_placeholder}
            className={c.input}
            maxLength={254}
          />
          <button type="submit" className={c.button} disabled={busy || !email.trim()}>
            {labels.add}
          </button>
        </form>
      )}
      {error && <p className={`${c.error} mt-2`} role="alert">{error}</p>}
    </div>
  )
}
