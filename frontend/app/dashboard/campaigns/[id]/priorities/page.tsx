"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import type { Campaign, CampaignPriority, PriorityLevel, ProductCategory, ProductType } from "@/types"
import { apiGet } from "@/lib/query"
import { useDict } from "@/context/DictionaryContext"
import { clearCampaignPriorityAction, setCampaignPriorityAction } from "@/lib/campaign-actions"
import {
  PRIORITY_CATEGORIES,
  PRIORITY_NOTE_MAX_LENGTH,
  categoryLevels,
  productPriorities,
  removePriority,
  upsertPriority,
} from "@/lib/campaign-priorities"
import { PriorityLevelSelector } from "@/components/PriorityLevelSelector"

/* Editor de prioridades de una campaña (solo administración nacional).
 *
 * Cada categoría tiene un selector de tres estados más "sin definir"; un clic
 * guarda. Los productos concretos se agregan desde el catálogo cuando importan
 * más que su categoría. Todo lo que se escribe aquí es público. */

interface Target {
  category: string
  productTypeId: string | null
}

export default function CampaignPrioritiesPage() {
  const { id } = useParams<{ id: string }>()
  const { data: session } = useSession()
  const dict = useDict()
  const t = dict.dashboard.campaign_priorities
  const categoryLabels = dict.dashboard.national.categories as Record<string, string>
  const isAdmin = session?.centerRole === "national_admin"
  const qc = useQueryClient()

  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  const campaignsQuery = useQuery({
    queryKey: ["campaigns", "all"],
    queryFn: () => apiGet<Campaign[]>("/api/campaigns"),
  })
  const campaign = campaignsQuery.data?.find((c) => c.id === id) ?? null

  const prioritiesQuery = useQuery({
    queryKey: ["campaign-priorities", id],
    queryFn: () => apiGet<CampaignPriority[]>(`/api/campaigns/${id}/priorities`),
    enabled: isAdmin && !!campaign && !campaign.is_general,
  })
  const priorities = prioritiesQuery.data ?? []
  const byCategory = categoryLevels(priorities)
  const products = productPriorities(priorities)

  const levelLabels: Record<PriorityLevel | "UNSET", string> = {
    UNSET: t.level_unset,
    URGENT: t.level_URGENT,
    ACCEPTED: t.level_ACCEPTED,
    ENOUGH: t.level_ENOUGH,
  }

  const keyOf = (target: Target) => `${target.category}:${target.productTypeId ?? "*"}`

  // El resultado del guardado se aplica a la lista en pantalla antes de
  // releerla: la relectura puede llegar con la versión anterior al cambio y
  // dejar el selector mostrando el nivel viejo aunque ya se guardó.
  async function run(
    key: string,
    work: () => Promise<(list: readonly CampaignPriority[]) => CampaignPriority[]>,
  ) {
    setBusy(key)
    setError(null)
    try {
      const apply = await work()
      const queryKey = ["campaign-priorities", id]
      await qc.cancelQueries({ queryKey })
      qc.setQueryData<CampaignPriority[]>(queryKey, (list) => apply(list ?? []))
      await qc.invalidateQueries({ queryKey, refetchType: "none" })
    } catch {
      // Un cambio que no se guardó no puede pasar por guardado: la página
      // pública seguiría diciendo lo anterior.
      setError(t.save_failed)
    } finally {
      setBusy(null)
    }
  }

  function setLevel(target: Target, current: CampaignPriority | undefined, level: PriorityLevel | null) {
    if (!campaign) return
    const key = keyOf(target)
    if (level === null) {
      if (current) {
        void run(key, async () => {
          await clearCampaignPriorityAction(campaign.id, campaign.slug, current.id)
          return (list) => removePriority(list, current.id)
        })
      }
      return
    }
    const note = notes[key] ?? current?.note ?? null
    void run(key, async () => {
      const saved = await setCampaignPriorityAction(campaign.id, campaign.slug, {
        category: target.category,
        product_type_id: target.productTypeId,
        level,
        note: note || null,
      })
      return (list) => upsertPriority(list, saved)
    })
  }

  function saveNote(target: Target, current: CampaignPriority) {
    if (!campaign) return
    const key = keyOf(target)
    void run(key, async () => {
      const saved = await setCampaignPriorityAction(campaign.id, campaign.slug, {
        category: target.category,
        product_type_id: target.productTypeId,
        level: current.level,
        note: (notes[key] ?? "").trim() || null,
      })
      return (list) => upsertPriority(list, saved)
    })
  }

  function noteEditor(target: Target, current: CampaignPriority) {
    const key = keyOf(target)
    const value = notes[key] ?? current.note ?? ""
    return (
      <div className="mt-2 flex gap-2">
        <input
          value={value}
          maxLength={PRIORITY_NOTE_MAX_LENGTH}
          onChange={(e) => setNotes((n) => ({ ...n, [key]: e.target.value }))}
          placeholder={t.note_placeholder}
          className="flex-1 rounded-lg border border-cardB px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
        />
        <button
          type="button"
          disabled={busy === key || value === (current.note ?? "")}
          onClick={() => saveNote(target, current)}
          className="rounded-lg border border-cardB px-3 py-1.5 text-xs font-medium text-mut hover:bg-card2 disabled:opacity-50"
        >
          {t.note_save}
        </button>
      </div>
    )
  }

  if (campaignsQuery.isPending) {
    return <div className="text-sm text-fnt py-8 text-center">{dict.dashboard.common.loading}</div>
  }

  const blocked = !isAdmin ? t.admin_only : !campaign ? t.not_found : campaign.is_general ? t.general_blocked : null

  return (
    <div className="max-w-3xl">
      <Link href="/dashboard/campaigns" className="text-xs text-mut hover:text-tx">
        {t.back}
      </Link>
      <h1 className="text-2xl font-semibold text-tx mt-2">
        {t.title}
        {campaign && <span className="text-mut font-normal"> · {campaign.name}</span>}
      </h1>
      <p className="text-sm text-mut mt-0.5">{t.subtitle}</p>

      {blocked ? (
        <div className="mt-6 rounded-xl border border-cardB bg-card p-6 text-sm text-mut">{blocked}</div>
      ) : (
        <>
          <div className="mt-4 rounded-lg border border-cardB bg-card2 px-3 py-2 text-xs text-mut space-y-1">
            <p>{t.public_note}</p>
            <p>{t.qualitative_note}</p>
            {campaign && !campaign.is_public && <p className="font-medium text-tx">{t.not_public}</p>}
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-dRejB border border-dRejB px-3 py-2 text-xs text-dRejT">
              {error}
            </p>
          )}

          <h2 className="mt-6 mb-2 text-sm font-semibold text-tx">{t.categories_title}</h2>
          <div className="rounded-xl border border-cardB bg-card divide-y divide-line">
            {PRIORITY_CATEGORIES.map((category) => {
              const target = { category, productTypeId: null }
              const current = byCategory[category]
              return (
                <div key={category} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-tx">{categoryLabels[category] ?? category}</span>
                    <PriorityLevelSelector
                      name={categoryLabels[category] ?? category}
                      value={current?.level ?? null}
                      labels={levelLabels}
                      disabled={busy === keyOf(target) || prioritiesQuery.isPending}
                      onChange={(level) => setLevel(target, current, level)}
                    />
                  </div>
                  {current && noteEditor(target, current)}
                </div>
              )
            })}
          </div>

          <h2 className="mt-6 mb-1 text-sm font-semibold text-tx">{t.products_title}</h2>
          <p className="text-xs text-fnt mb-2">{t.products_help}</p>
          <div className="rounded-xl border border-cardB bg-card divide-y divide-line">
            {products.map((p) => {
              const target = { category: p.category, productTypeId: p.product_type_id }
              return (
                <div key={p.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-tx">
                      <span className="font-medium">{p.product_display_name}</span>{" "}
                      <span className="text-xs text-fnt">· {categoryLabels[p.category] ?? p.category}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <PriorityLevelSelector
                        name={p.product_display_name ?? p.category}
                        value={p.level}
                        labels={levelLabels}
                        allowUnset={false}
                        disabled={busy === keyOf(target)}
                        onChange={(level) => setLevel(target, p, level)}
                      />
                      <button
                        type="button"
                        disabled={busy === keyOf(target)}
                        onClick={() => setLevel(target, p, null)}
                        className="text-xs text-mut hover:text-dRejT underline disabled:opacity-50"
                      >
                        {t.remove}
                      </button>
                    </div>
                  </div>
                  {noteEditor(target, p)}
                </div>
              )
            })}
            <AddProduct
              labels={levelLabels}
              categoryLabels={categoryLabels}
              texts={t}
              disabled={busy !== null}
              onAdd={(product, level) =>
                setLevel({ category: product.category, productTypeId: product.id }, undefined, level)
              }
            />
          </div>
        </>
      )}
    </div>
  )
}

interface AddProductProps {
  labels: Record<PriorityLevel | "UNSET", string>
  categoryLabels: Record<string, string>
  texts: { add_product: string; search_placeholder: string; search_empty: string; pick_level_first: string }
  disabled: boolean
  onAdd: (product: ProductType, level: PriorityLevel) => void
}

function AddProduct({ labels, categoryLabels, texts, disabled, onAdd }: AddProductProps) {
  const [category, setCategory] = useState<ProductCategory>("MEDICINE")
  const [query, setQuery] = useState("")
  const [picked, setPicked] = useState<ProductType | null>(null)

  const search = useQuery({
    queryKey: ["product-search", category, query],
    queryFn: () =>
      apiGet<ProductType[]>(
        `/api/product-types/search?${new URLSearchParams({ q: query, category })}`,
      ),
    enabled: query.trim().length >= 2,
  })
  const results = search.data ?? []

  return (
    <div className="px-4 py-3 space-y-2">
      <p className="text-xs font-medium text-mut">{texts.add_product}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value as ProductCategory)
            setPicked(null)
          }}
          className="rounded-lg border border-cardB px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
        >
          {PRIORITY_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {categoryLabels[c] ?? c}
            </option>
          ))}
        </select>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPicked(null)
          }}
          placeholder={texts.search_placeholder}
          className="flex-1 rounded-lg border border-cardB px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
        />
      </div>

      {picked ? (
        <div className="rounded-lg border border-cardB px-3 py-2">
          <p className="text-xs text-mut mb-1.5">
            {texts.pick_level_first} <span className="font-medium text-tx">{picked.display_name}</span>
          </p>
          <PriorityLevelSelector
            name={picked.display_name}
            value={null}
            labels={labels}
            allowUnset={false}
            disabled={disabled}
            onChange={(level) => {
              if (!level) return
              onAdd(picked, level)
              setPicked(null)
              setQuery("")
            }}
          />
        </div>
      ) : (
        query.trim().length >= 2 &&
        !search.isPending && (
          results.length === 0 ? (
            <p className="text-xs text-fnt">{texts.search_empty}</p>
          ) : (
            <ul className="max-h-48 overflow-y-auto rounded-lg border border-cardB divide-y divide-line">
              {results.slice(0, 20).map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => setPicked(product)}
                    className="w-full text-left px-3 py-2 text-sm text-tx hover:bg-card2"
                  >
                    {product.display_name}
                    {product.strength && <span className="text-xs text-fnt"> · {product.strength}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )
        )
      )}
    </div>
  )
}
