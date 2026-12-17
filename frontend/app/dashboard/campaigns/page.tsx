"use client"

import Link from "next/link"
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { createCampaignAction, updateCampaignAction } from "@/lib/campaign-actions"
import { canBePublic, publicPageHref } from "@/lib/campaign-visibility"
import { COUNTRIES, countryName, flagEmoji } from "@/lib/countries"
import type { Campaign, Center } from "@/types"
import { useDict } from "@/context/DictionaryContext"

import { PageAction } from "@/components/PageAction"

const EMPTY_FORM = {
  name: "",
  origin_country: "",
  destination_country: "",
  description: "",
  start_date: "",
  end_date: "",
  is_public: false,
}

export default function CampaignsPage() {
  const dict = useDict()
  const t = dict.dashboard.campaigns

  const { data: session, status } = useSession()
  const isAdmin = session?.centerRole === "national_admin"

  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const [centers, setCenters] = useState<Center[]>([])
  const [selectedCenterIds, setSelectedCenterIds] = useState<string[]>([])

  useEffect(() => {
    if (status !== "authenticated") return
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then(setCampaigns)
      .catch(() => setCampaigns([]))
      .finally(() => setLoading(false))
  }, [status])

  useEffect(() => {
    if (!showForm || !isAdmin) return
    fetch("/api/centers")
      .then((r) => (r.ok ? r.json() : []))
      .then(setCenters)
      .catch(() => setCenters([]))
  }, [showForm, isAdmin])

  function toggleCenter(centerId: string) {
    setSelectedCenterIds((ids) =>
      ids.includes(centerId) ? ids.filter((id) => id !== centerId) : [...ids, centerId]
    )
  }

  const field =
    (k: Exclude<keyof typeof EMPTY_FORM, "is_public">) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    setError(null)
    try {
      const created = await createCampaignAction({
        name: form.name.trim(),
        origin_country: form.origin_country || undefined,
        destination_country: form.destination_country || undefined,
        description: form.description || undefined,
        start_date: form.start_date || undefined,
        end_date: form.end_date || undefined,
        center_ids: selectedCenterIds.length > 0 ? selectedCenterIds : undefined,
        is_public: form.is_public,
      })
      setCampaigns((cs) => [created, ...cs])
      closeForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.dashboard.common.error_unknown)
    } finally {
      setSaving(false)
    }
  }

  function closeForm() {
    setForm(EMPTY_FORM)
    setSelectedCenterIds([])
    setError(null)
    setShowForm(false)
  }

  async function toggleActive(campaign: Campaign) {
    if (!isAdmin) return
    try {
      const updated = await updateCampaignAction(campaign.id, { is_active: !campaign.is_active })
      setCampaigns((cs) => cs.map((c) => (c.id === updated.id ? updated : c)))
    } catch {
      // ignore
    }
  }

  async function togglePublic(campaign: Campaign) {
    if (!isAdmin || !canBePublic(campaign)) return
    setActionError(null)
    try {
      const updated = await updateCampaignAction(campaign.id, { is_public: !campaign.is_public })
      setCampaigns((cs) => cs.map((c) => (c.id === updated.id ? updated : c)))
    } catch {
      // Publicar o retirar una página pública no puede fallar en silencio:
      // quien administra creería que la campaña ya se ve (o ya no).
      setActionError(t.update_failed)
    }
  }

  if (status === "loading" || loading) {
    return <div className="text-sm text-fnt py-8 text-center">{dict.dashboard.common.loading}</div>
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-tx">{t.title_full}</h1>
          <p className="text-sm text-mut mt-0.5">{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-mut">
            {campaigns.length === 1 ? t.count_one : t.count_other.replace("{count}", String(campaigns.length))}
          </span>
          {isAdmin && !showForm && (
            <PageAction onClick={() => setShowForm(true)} icon="plus" label={t.new} />
          )}
        </div>
      </div>

      {actionError && (
        <p role="alert" className="mb-4 rounded-lg bg-dRejB border border-dRejB px-3 py-2 text-xs text-dRejT">
          {actionError}
        </p>
      )}

      {showForm && isAdmin && (
        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-xl border border-cardB bg-card p-5 space-y-3"
        >
          <p className="text-sm font-medium text-mut">{t.form_title}</p>

          {error && (
            <p className="rounded-lg bg-dRejB border border-dRejB px-3 py-2 text-xs text-dRejT">
              {error}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs text-mut">{t.field_name_required}</label>
              <input
                required
                value={form.name}
                onChange={field("name")}
                placeholder={t.field_name_placeholder}
                className="mt-1 w-full rounded-lg border border-cardB px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
              />
            </div>
            <div>
              <label className="text-xs text-mut">{t.field_origin}</label>
              <select
                value={form.origin_country}
                onChange={field("origin_country")}
                className="mt-1 w-full rounded-lg border border-cardB px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
              >
                <option value="">{t.select_country}</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {flagEmoji(c.code)} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-mut">{t.field_destination}</label>
              <select
                value={form.destination_country}
                onChange={field("destination_country")}
                className="mt-1 w-full rounded-lg border border-cardB px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
              >
                <option value="">{t.select_country}</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {flagEmoji(c.code)} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-mut">{t.field_start_date}</label>
              <input
                type="date"
                value={form.start_date}
                onChange={field("start_date")}
                className="mt-1 w-full rounded-lg border border-cardB px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
              />
            </div>
            <div>
              <label className="text-xs text-mut">{t.field_end_date}</label>
              <input
                type="date"
                value={form.end_date}
                onChange={field("end_date")}
                className="mt-1 w-full rounded-lg border border-cardB px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-mut">{t.field_description}</label>
              <textarea
                value={form.description}
                onChange={field("description")}
                rows={2}
                className="mt-1 w-full rounded-lg border border-cardB px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)] resize-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-line">
            <label className="flex items-start gap-2 text-sm text-tx cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_public}
                onChange={(e) => setForm((f) => ({ ...f, is_public: e.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-inpB text-tx focus:ring-[var(--gold)]"
              />
              <span>
                {t.field_public}
                <span className="block text-xs text-fnt mt-0.5">{t.field_public_help}</span>
              </span>
            </label>
          </div>

          <div className="pt-2 border-t border-line">
            <label className="text-xs text-mut">{t.field_centers}</label>
            <p className="text-xs text-fnt mt-0.5 mb-2">{t.field_centers_help}</p>
            {centers.length === 0 ? (
              <p className="text-xs text-fnt">{t.no_centers_available}</p>
            ) : (
              <>
                <div className="max-h-40 overflow-y-auto rounded-lg border border-cardB divide-y divide-line">
                  {centers.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-mut hover:bg-card2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCenterIds.includes(c.id)}
                        onChange={() => toggleCenter(c.id)}
                        className="h-4 w-4 rounded border-inpB text-tx focus:ring-[var(--gold)]"
                      />
                      {c.name}
                    </label>
                  ))}
                </div>
                {selectedCenterIds.length > 0 && (
                  <p className="text-xs text-mut mt-1.5">
                    {selectedCenterIds.length === 1
                      ? t.centers_selected_one
                      : t.centers_selected_other.replace("{count}", String(selectedCenterIds.length))}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-lg border border-cardB px-4 py-2 text-sm font-medium text-mut hover:bg-card2 disabled:opacity-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              {saving ? t.saving : t.create}
            </button>
          </div>
        </form>
      )}

      {campaigns.length === 0 ? (
        <div className="rounded-xl border border-cardB bg-card p-8 text-center text-sm text-mut">
          {isAdmin ? t.empty_admin : t.empty_user}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => {
            const publicHref = publicPageHref(c)
            return (
              <div
                key={c.id}
                className="rounded-xl border border-cardB bg-card p-4 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-tx leading-snug">{c.name}</span>
                  <button
                    onClick={() => toggleActive(c)}
                    disabled={!isAdmin}
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                      c.is_active
                        ? "bg-dSealB text-dSealT" + (isAdmin ? " hover:bg-dSealB cursor-pointer" : "")
                        : "bg-chip text-mut" + (isAdmin ? " hover:bg-chip cursor-pointer" : "")
                    }`}
                    title={isAdmin ? (c.is_active ? t.toggle_deactivate : t.toggle_activate) : undefined}
                  >
                    {c.is_active ? t.active : t.inactive}
                  </button>
                </div>

                {canBePublic(c) && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => togglePublic(c)}
                      disabled={!isAdmin}
                      aria-pressed={c.is_public}
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        c.is_public ? "bg-dSealB text-dSealT" : "bg-chip text-mut"
                      }${isAdmin ? " cursor-pointer hover:opacity-80" : ""}`}
                      title={isAdmin ? (c.is_public ? t.toggle_unpublish : t.toggle_publish) : undefined}
                    >
                      {c.is_public ? t.public : t.internal}
                    </button>
                    {publicHref ? (
                      <Link
                        href={publicHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-mut hover:text-tx underline"
                      >
                        {t.view_public_page}
                      </Link>
                    ) : (
                      c.is_public && !c.is_active && (
                        <span className="text-xs text-fnt">{t.public_while_inactive}</span>
                      )
                    )}
                  </div>
                )}

                {(c.origin_country || c.destination_country) && (
                  <p className="text-xs font-medium text-mut">
                    {c.origin_country && (
                      <>{flagEmoji(c.origin_country)} {countryName(c.origin_country)}</>
                    )}
                    {c.origin_country && c.destination_country && " → "}
                    {c.destination_country && (
                      <>{flagEmoji(c.destination_country)} {countryName(c.destination_country)}</>
                    )}
                  </p>
                )}

                {c.description && (
                  <p className="text-xs text-mut line-clamp-2">{c.description}</p>
                )}

                {(c.start_date || c.end_date) && (
                  <p className="text-xs text-fnt">
                    {c.start_date && new Date(c.start_date).toLocaleDateString("es-MX")}
                    {c.start_date && c.end_date && " — "}
                    {c.end_date && new Date(c.end_date).toLocaleDateString("es-MX")}
                  </p>
                )}

                <div className="pt-1 border-t border-line flex flex-wrap gap-x-4 gap-y-1">
                  <Link
                    href={`/dashboard/campaigns/${c.id}/members`}
                    className="text-xs text-mut hover:text-tx"
                  >
                    {t.view_members}
                  </Link>
                  {isAdmin && canBePublic(c) && (
                    <Link
                      href={`/dashboard/campaigns/${c.id}/priorities`}
                      className="text-xs text-mut hover:text-tx"
                    >
                      {t.view_priorities}
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
