"use client"

/* Enlaces de invitación de un centro y las solicitudes que llegan por ellos.
 *
 * El enlace en claro solo existe en la respuesta de su creación: el servidor
 * guarda el hash. Por eso esta página lo enseña una vez, con su QR listo para
 * imprimir, y avisa que no se vuelve a ver. */

import { useMemo, useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { BrowserQRCodeSvgWriter } from "@zxing/library"
import { apiFetch } from "@/lib/api"
import type { Center } from "@/types"
import { operableCenters } from "@/lib/center-access"
import { useDict, useLocale } from "@/context/DictionaryContext"
import { LOCALE_TAGS } from "@/lib/routes"

interface Invite {
  id: string
  label: string | null
  requires_approval: boolean
  expires_at: string | null
  max_uses: number | null
  use_count: number
  status: "ACTIVE" | "EXPIRED" | "REVOKED" | "EXHAUSTED"
}

interface CreatedInvite extends Invite {
  token: string
  join_url: string
  center_name: string
}

interface JoinRequest {
  id: string
  full_name: string
  email: string
  email_verified_at: string | null
}

const INPUT =
  "mt-1 w-full rounded-lg border border-cardB px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"

function useQrSvg(url: string, size: number): string {
  return useMemo(() => {
    try {
      return new BrowserQRCodeSvgWriter().write(url, size, size).outerHTML
    } catch {
      return ""
    }
  }, [url, size])
}

function CreatedCard({ invite }: { invite: CreatedInvite }) {
  const t = useDict().dashboard.team_invites
  const svg = useQrSvg(invite.join_url, 240)
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(invite.join_url)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="mb-6 rounded-xl border border-dSealB bg-card p-5 print:border-0">
      <p className="text-sm font-semibold text-tx print:hidden">{t.created_heading}</p>
      <p className="mt-1 text-xs text-dRejT print:hidden">{t.created_once}</p>
      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center">
          <p className="hidden text-center text-lg font-semibold text-tx print:block">{invite.center_name}</p>
          <p className="hidden text-center text-sm text-mut print:block">{t.print_title}</p>
          {/* SVG generado aquí mismo a partir de nuestra propia URL: no hay
              contenido de terceros que escapar. */}
          <div className="bg-white p-2" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
        <div className="min-w-0 flex-1 print:hidden">
          <p className="break-all rounded-lg bg-card2 px-3 py-2 font-mono text-xs text-tx">{invite.join_url}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={copy} className="rounded-lg bg-[var(--blue)] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90">
              {copied ? t.copied : t.copy}
            </button>
            <button onClick={() => window.print()} className="rounded-lg border border-cardB px-3 py-1.5 text-sm text-tx hover:bg-card2">
              {t.print}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TeamInvitesPage() {
  const dict = useDict()
  const t = dict.dashboard.team_invites
  const locale = useLocale()
  const { data: session } = useSession()
  const token = session?.accessToken ?? ""
  const isNationalAdmin = session?.centerRole === "national_admin"
  const canManage = session?.centerRole === "coordinator" || isNationalAdmin
  const qc = useQueryClient()

  const [selectedCenterId, setSelectedCenterId] = useState("")
  const [label, setLabel] = useState("")
  const [days, setDays] = useState(30)
  const [maxUses, setMaxUses] = useState("")
  const [requiresApproval, setRequiresApproval] = useState(true)
  const [neverExpires, setNeverExpires] = useState(false)
  const [created, setCreated] = useState<CreatedInvite | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [rejecting, setRejecting] = useState<string | null>(null)
  const [reason, setReason] = useState("")
  const [revoking, setRevoking] = useState<string | null>(null)

  const centersQuery = useQuery({
    queryKey: ["centers"],
    queryFn: () => apiFetch<Center[]>("/v1/centers", { token }),
    enabled: isNationalAdmin && !!token,
  })
  // Solo se crea en los centros que se operan (Fase 37).
  const centers = operableCenters(centersQuery.data ?? [])
  const centerId = isNationalAdmin ? selectedCenterId || centers[0]?.id || "" : session?.centerId ?? ""

  const base = `/v1/centers/${centerId}`
  const enabled = canManage && !!centerId && !!token
  const invitesQuery = useQuery({
    queryKey: ["center-invites", centerId],
    queryFn: () => apiFetch<Invite[]>(`${base}/invites`, { token }),
    enabled,
  })
  const requestsQuery = useQuery({
    queryKey: ["center-join-requests", centerId],
    queryFn: () => apiFetch<JoinRequest[]>(`${base}/join-requests`, { token }),
    enabled,
  })

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["center-invites", centerId] })
    qc.invalidateQueries({ queryKey: ["center-join-requests", centerId] })
    qc.invalidateQueries({ queryKey: ["center-users", centerId] })
  }

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch<CreatedInvite>(`${base}/invites`, {
        method: "POST",
        token,
        body: JSON.stringify({
          label: label.trim() || undefined,
          // null explícito = no vence; el backend lo exige con aprobación.
          expires_in_days: neverExpires && requiresApproval ? null : days,
          max_uses: maxUses ? Number(maxUses) : undefined,
          requires_approval: requiresApproval,
        }),
      }),
    onSuccess: (inv) => {
      setCreated(inv)
      setLabel("")
      setMaxUses("")
      refresh()
    },
  })

  const revokeMutation = useMutation({
    mutationFn: (id: string) => apiFetch<Invite>(`${base}/invites/${id}/revoke`, { method: "POST", token }),
    onSuccess: () => { setRevoking(null); refresh() },
  })

  const reactivateMutation = useMutation({
    mutationFn: (id: string) => apiFetch<Invite>(`${base}/invites/${id}/reactivate`, { method: "POST", token }),
    onSuccess: () => refresh(),
  })

  const approveMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`${base}/join-requests/${id}/approve`, { method: "POST", token }),
    onSuccess: () => { setNotice(t.approved_ok); refresh() },
  })

  const rejectMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`${base}/join-requests/${id}/reject`, {
        method: "POST",
        token,
        body: JSON.stringify({ reason: reason.trim() || undefined }),
      }),
    onSuccess: () => { setNotice(t.rejected_ok); setRejecting(null); setReason(""); refresh() },
  })

  const error =
    [invitesQuery.error, requestsQuery.error, createMutation.error, revokeMutation.error, reactivateMutation.error,
      approveMutation.error, rejectMutation.error].find((e): e is Error => e instanceof Error)?.message ?? null

  const fmt = (iso: string) => new Date(iso).toLocaleDateString(LOCALE_TAGS[locale])
  const invites = invitesQuery.data ?? []
  const requests = requestsQuery.data ?? []

  if (session && !canManage) {
    return <p className="text-sm text-mut">{dict.dashboard.common.loading}</p>
  }

  return (
    <div className="max-w-4xl">
      <div className="print:hidden">
        <Link href="/dashboard/team" className="text-xs text-mut hover:text-tx">{t.back}</Link>
        <h1 className="mt-2 text-2xl font-semibold text-tx">{t.title}</h1>
        <p className="mt-1 text-sm text-mut">{t.lead}</p>

        {isNationalAdmin && centers.length > 0 && (
          <div className="mt-4 max-w-xs">
            <label className="text-xs text-mut">{dict.dashboard.team.select_center_label}</label>
            <select value={centerId} onChange={(e) => { setSelectedCenterId(e.target.value); setCreated(null) }} className={INPUT}>
              {centers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <p className="mt-1 text-xs text-fnt">{dict.dashboard.centers.assigned_only_hint}</p>
          </div>
        )}
        {isNationalAdmin && centersQuery.isSuccess && centers.length === 0 && (
          <p className="mt-4 text-sm text-mut">{dict.dashboard.centers.no_assigned_centers}</p>
        )}

        {error && <p className="mt-4 rounded-lg border border-dRejB bg-dRejB px-3 py-2 text-xs text-dRejT">{error}</p>}
        {notice && <p className="mt-4 rounded-lg border border-dSealB bg-dSealB px-3 py-2 text-xs text-dSealT">{notice}</p>}

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-mut">{t.pending_heading}</h2>
          {requests.length === 0 ? (
            <p className="text-sm text-fnt">{t.pending_empty}</p>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-cardB bg-card">
              {requests.map((r) => (
                <li key={r.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-tx">{r.full_name}</p>
                      <p className="text-xs text-mut break-all">{r.email}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setNotice(null); approveMutation.mutate(r.id) }}
                        disabled={approveMutation.isPending}
                        className="rounded-lg bg-[var(--blue)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                      >
                        {t.approve}
                      </button>
                      <button
                        onClick={() => { setNotice(null); setRejecting(rejecting === r.id ? null : r.id) }}
                        className="rounded-lg border border-cardB px-3 py-1.5 text-xs text-dRejT hover:bg-dRejB"
                      >
                        {t.reject}
                      </button>
                    </div>
                  </div>
                  {rejecting === r.id && (
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <label className="text-xs text-mut">{t.reject_reason}</label>
                        <input value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} className={INPUT} />
                      </div>
                      <button
                        onClick={() => rejectMutation.mutate(r.id)}
                        disabled={rejectMutation.isPending}
                        className="rounded-lg bg-dRejT px-3 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                      >
                        {t.confirm_reject}
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-mut">{t.create_heading}</h2>
          <form
            onSubmit={(e) => { e.preventDefault(); setCreated(null); createMutation.mutate() }}
            className="space-y-3 rounded-xl border border-cardB bg-card p-5"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <label className="text-xs text-mut">{t.field_label}</label>
                <input value={label} maxLength={120} onChange={(e) => setLabel(e.target.value)} placeholder={t.field_label_placeholder} className={INPUT} />
              </div>
              <div>
                <label className="text-xs text-mut">{t.field_days}</label>
                <input type="number" min={1} max={180} required={!neverExpires} disabled={neverExpires && requiresApproval} value={days} onChange={(e) => setDays(Number(e.target.value))} className={`${INPUT} disabled:opacity-50`} />
              </div>
              <div>
                <label className="text-xs text-mut">{t.field_max_uses}</label>
                <input type="number" min={1} max={10000} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} className={INPUT} />
              </div>
            </div>
            <label className="flex items-start gap-2 text-sm text-tx">
              <input type="checkbox" checked={requiresApproval} onChange={(e) => { setRequiresApproval(e.target.checked); if (!e.target.checked) setNeverExpires(false) }} className="mt-1" />
              <span>
                {t.field_requires_approval}
                <span className="block text-xs text-mut">{t.requires_approval_hint}</span>
              </span>
            </label>
            <label className={`flex items-start gap-2 text-sm text-tx ${requiresApproval ? "" : "opacity-50"}`}>
              <input type="checkbox" checked={neverExpires && requiresApproval} disabled={!requiresApproval} onChange={(e) => setNeverExpires(e.target.checked)} className="mt-1" />
              <span>
                {t.never_expires}
                <span className="block text-xs text-mut">{t.never_expires_hint}</span>
              </span>
            </label>
            <div className="flex justify-end">
              <button type="submit" disabled={createMutation.isPending || !centerId}
                className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
                {createMutation.isPending ? t.creating : t.create}
              </button>
            </div>
          </form>
        </section>
      </div>

      {created && (
        <div className="mt-6">
          <CreatedCard invite={created} />
        </div>
      )}

      <section className="mt-8 print:hidden">
        <h2 className="mb-3 text-sm font-semibold text-mut">{t.list_heading}</h2>
        <div className="overflow-x-auto rounded-xl border border-cardB bg-card">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="border-b border-cardB bg-card2">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-mut">{t.col_link}</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-mut">{t.col_uses}</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-mut">{t.col_expires}</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-mut">{t.col_status}</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {invites.map((i) => (
                <tr key={i.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-tx">{i.label ?? t.unnamed}</p>
                    <p className="text-xs text-mut">{i.requires_approval ? t.approval_on : t.approval_off}</p>
                  </td>
                  <td className="px-4 py-3 text-tx">{i.max_uses ? `${i.use_count} / ${i.max_uses}` : i.use_count}</td>
                  <td className="px-4 py-3 text-tx">{i.expires_at ? fmt(i.expires_at) : t.no_expiry}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${i.status === "ACTIVE" ? "bg-dSealB text-dSealT" : "bg-chip text-mut"}`}>
                      {t.status[i.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {i.status === "REVOKED" && (
                      <button onClick={() => reactivateMutation.mutate(i.id)} disabled={reactivateMutation.isPending}
                        className="rounded px-2 py-1 text-xs text-dDraftT hover:bg-dDraftB disabled:opacity-40">
                        {t.reactivate}
                      </button>
                    )}
                    {i.status === "ACTIVE" && (
                      revoking === i.id ? (
                        <button onClick={() => revokeMutation.mutate(i.id)} disabled={revokeMutation.isPending}
                          className="rounded px-2 py-1 text-xs font-medium text-dRejT hover:bg-dRejB disabled:opacity-40">
                          {t.confirm_revoke}
                        </button>
                      ) : (
                        <button onClick={() => setRevoking(i.id)} className="rounded px-2 py-1 text-xs text-dRejT hover:bg-dRejB">
                          {t.revoke}
                        </button>
                      )
                    )}
                  </td>
                </tr>
              ))}
              {invites.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-fnt">{t.list_empty}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
