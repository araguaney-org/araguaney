"use client"

/* El mapa de centros (Fase 38): cajas por país con responsables y gente.
 *
 * Solo consulta, y por partes. La primera carga trae de cada centro las
 * cifras y un adelanto; «+N más» pide el resto de ese grupo por páginas, y la
 * búsqueda corre en el servidor. Las cajas fuera de pantalla no se dibujan
 * hasta que se acercan (`content-visibility`). La lógica pura vive en
 * `@/lib/center-map`. */

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"

import { useDict, useLocale } from "@/context/DictionaryContext"
import {
  filterCenters,
  groupByCountry,
  groupOf,
  groupSize,
  initials,
  PEOPLE_PAGE_SIZE,
  searchTerm,
  summarize,
  type MapScope,
} from "@/lib/center-map"
import { loadCenterPeopleAction, searchCenterMapAction } from "@/lib/center-map-actions"
import { flagEmoji } from "@/lib/countries"
import { pluralWord } from "@/lib/plural"
import type { CenterMapCenter, CenterMapGroup, CenterMapPerson } from "@/types"

/** Espera tras la última tecla antes de buscar. */
const SEARCH_DEBOUNCE_MS = 300

type Labels = ReturnType<typeof useDict>["dashboard"]["center_map"]

interface CenterMapViewProps {
  centers: CenterMapCenter[]
  currentUserId: string
}

function countryLabel(code: string | null, locale: string, fallback: string): string {
  if (!code) return fallback
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code
  } catch {
    return code
  }
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className="inline-flex rounded-full bg-chip p-[3px]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-3 py-1 text-xs ${
            value === o.value ? "bg-card font-semibold text-tx shadow-sm" : "text-mut"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function PersonChip({ person, t }: { person: CenterMapPerson; t: Labels }) {
  const name = person.name ?? "—"
  const avatar =
    person.center_role === "coordinator"
      ? "border border-goldB bg-goldSoft text-dDraftT"
      : "bg-dShipB text-dShipT"
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full bg-chip py-[3px] pl-[3px] pr-2.5 text-xs text-tx ${
        person.is_active ? "" : "opacity-50"
      }`}
      title={person.is_active ? name : `${name} (${t.inactive_account})`}
    >
      <span className={`grid h-[22px] w-[22px] flex-none place-items-center rounded-full text-[10px] font-bold ${avatar}`}>
        {initials(person.name)}
      </span>
      <span className={`truncate ${person.is_active ? "" : "line-through"}`}>{name}</span>
    </span>
  )
}

const PILL = "rounded-full border border-dashed border-inpB px-2.5 py-[3px] text-xs text-mut disabled:opacity-50"

function PeopleGroup({
  centerId,
  label,
  group,
  query,
  t,
}: {
  centerId: string
  label: string
  group: CenterMapGroup
  query: string | null
  t: Labels
}) {
  // `null`: solo el adelanto. Con lista: lo que se fue cargando por páginas.
  const [loaded, setLoaded] = useState<CenterMapPerson[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  // «Ver menos» invalida lo que estaba en camino: una página que llega
  // después no debe reaparecer sola, ni sin la primera.
  const generation = useRef(0)
  // Solo se filtra al paginar si el grupo viene filtrado. Una caja que
  // aparece porque coincide el centro enseña a toda su gente.
  const pageQuery = group.matched !== null ? query : null

  const size = groupSize(group)
  const shown = loaded ?? group.preview
  const hidden = Math.max(size - shown.length, 0)

  async function loadPage(offset: number) {
    const ticket = generation.current
    setBusy(true)
    setFailed(false)
    const result = await loadCenterPeopleAction(centerId, group.role, pageQuery, offset, PEOPLE_PAGE_SIZE)
    if (ticket !== generation.current) return
    if (result.ok) {
      // Por id: si alguien se dio de alta entre una página y otra, el
      // desplazamiento corre y la misma persona podría venir dos veces.
      setLoaded((prev) => {
        const base = offset === 0 ? [] : (prev ?? [])
        const seen = new Set(base.map((p) => p.id))
        return [...base, ...result.page.items.filter((p) => !seen.has(p.id))]
      })
    } else {
      setFailed(true)
    }
    setBusy(false)
  }

  const count =
    group.matched !== null
      ? t.matched_of.replace("{matched}", String(group.matched)).replace("{total}", String(group.total))
      : group.active === group.total
        ? String(group.total)
        : t.active_of.replace("{active}", String(group.active)).replace("{total}", String(group.total))

  return (
    <div>
      <div className="mb-1.5 flex justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-mut">
        <span>{label}</span>
        <span className="normal-case tracking-normal">{count}</span>
      </div>
      {size === 0 ? (
        <p className="text-xs italic text-fnt">{group.matched !== null ? t.no_matches : t.no_people}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {shown.map((p) => (
            <PersonChip key={p.id} person={p} t={t} />
          ))}
          {hidden > 0 && (
            <button type="button" className={PILL} disabled={busy} onClick={() => loadPage(loaded ? loaded.length : 0)}>
              {busy ? t.loading : loaded ? t.load_more : t.more.replace("{n}", String(hidden))}
            </button>
          )}
          {loaded && (
            <button
              type="button"
              className={PILL}
              onClick={() => {
                generation.current += 1
                setBusy(false)
                setLoaded(null)
              }}
            >
              {t.less}
            </button>
          )}
        </div>
      )}
      {failed && (
        <p className="mt-1 text-xs text-dRejT" role="alert">
          {t.load_error}
        </p>
      )}
    </div>
  )
}

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${className}`}>{children}</span>
}

function CenterCard({
  center,
  currentUserId,
  query,
  t,
}: {
  center: CenterMapCenter
  currentUserId: string
  query: string | null
  t: Labels
}) {
  const coordinators = groupOf(center, "coordinator")
  const volunteers = groupOf(center, "volunteer")
  const total = coordinators.total + volunteers.total
  const frame = center.can_manage ? "border-gold ring-1 ring-inset ring-goldB" : "border-cardB"

  return (
    <article
      // Fuera de pantalla no se dibuja; el tamaño estimado evita que la barra
      // de desplazamiento brinque mientras se acercan.
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 320px" }}
      className={`flex flex-col gap-2.5 rounded-2xl border bg-card p-3.5 ${frame} ${center.is_active ? "" : "opacity-60"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[15px] font-bold leading-tight text-tx">{center.name}</h3>
          {center.state_name && <p className="text-xs text-mut">{center.state_name}</p>}
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {center.can_manage ? (
            <Badge className="border border-goldB bg-goldSoft text-dDraftT">{t.badge_mine}</Badge>
          ) : (
            <Badge className="bg-chip text-mut">{t.badge_read_only}</Badge>
          )}
          {center.is_active ? (
            <Badge className="bg-dSealB text-dSealT">{t.badge_active}</Badge>
          ) : (
            <Badge className="bg-dRejB text-dRejT">{t.badge_inactive}</Badge>
          )}
          {center.is_demo && <Badge className="bg-dShipB text-dShipT">{t.badge_demo}</Badge>}
        </div>
      </div>

      <div className="rounded-lg border border-line bg-card2 px-2.5 py-2 text-xs text-tx">
        <p className="mb-0.5 text-[10px] uppercase tracking-wide text-mut">{t.managers}</p>
        {center.managers.length === 0 ? (
          <p className="text-dRejT">{t.no_manager}</p>
        ) : (
          <p>
            {center.managers.map((m, i) => (
              <span key={m.id}>
                {i > 0 && " · "}
                {m.id === currentUserId ? (
                  <b>
                    {m.name ?? "—"} ({t.you})
                  </b>
                ) : (
                  (m.name ?? "—")
                )}
              </span>
            ))}
          </p>
        )}
      </div>

      <PeopleGroup centerId={center.id} label={t.coordination} group={coordinators} query={query} t={t} />
      <PeopleGroup centerId={center.id} label={t.volunteers} group={volunteers} query={query} t={t} />

      <div className="mt-auto flex items-center justify-between border-t border-line pt-2 text-xs text-mut">
        <span>
          {total} {pluralWord(total, t.people)}
        </span>
        <Link href={`/dashboard/team?center=${encodeURIComponent(center.id)}`} className="font-semibold text-blue">
          {t.open_team} →
        </Link>
      </div>
    </article>
  )
}

export function CenterMapView({ centers: initial, currentUserId }: CenterMapViewProps) {
  const t = useDict().dashboard.center_map
  const locale = useLocale()
  const [scope, setScope] = useState<MapScope>("all")
  const [includeInactive, setIncludeInactive] = useState(false)
  const [input, setInput] = useState("")
  // Lo que el servidor devolvió para la última búsqueda que terminó.
  const [result, setResult] = useState<{ term: string | null; centers: CenterMapCenter[] }>({
    term: null,
    centers: initial,
  })
  // La búsqueda que falló; se reintenta en cuanto lo escrito cambia.
  const [failedTerm, setFailedTerm] = useState<string | null>(null)
  // Solo la respuesta de la búsqueda más reciente cuenta: una lenta que
  // llega tarde no pisa a la que la siguió.
  const latest = useRef(0)

  const wanted = searchTerm(input)
  // Mientras lo escrito no coincide con lo que se ve, se está buscando.
  const searchFailed = failedTerm !== null && failedTerm === wanted
  const searching = wanted !== result.term && !searchFailed

  useEffect(() => {
    // Cada cambio invalida lo que estaba en camino, también cuando se vuelve
    // a escribir lo que ya se tenía: si no, la respuesta de una búsqueda
    // abandonada llegaría después y la pisaría.
    const ticket = ++latest.current
    if (wanted === result.term) return
    const timer = setTimeout(async () => {
      if (wanted === null) {
        setResult({ term: null, centers: initial })
        setFailedTerm(null)
        return
      }
      const res = await searchCenterMapAction(wanted)
      if (ticket !== latest.current) return
      if (res.ok) {
        setResult({ term: wanted, centers: res.centers })
        setFailedTerm(null)
      } else {
        setFailedTerm(wanted)
      }
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [wanted, result.term, initial])

  const visible = useMemo(
    () => filterCenters(result.centers, { scope, includeInactive }),
    [result.centers, scope, includeInactive],
  )
  const groups = useMemo(() => groupByCountry(visible), [visible])
  const stats = summarize(visible)

  if (initial.length === 0) {
    return <p className="text-sm text-mut">{t.no_centers}</p>
  }

  const tiles: [number, string][] = [
    [stats.centers, pluralWord(stats.centers, t.stat_centers)],
    [stats.mine, t.stat_mine],
    [stats.activePeople, pluralWord(stats.activePeople, t.stat_people)],
    [stats.withoutManager, t.stat_without_manager],
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {tiles.map(([n, label]) => (
          <div key={label} className="rounded-xl border border-cardB bg-card px-3.5 py-3">
            <p className="text-2xl font-bold text-tx">{n.toLocaleString(locale)}</p>
            <p className="text-xs text-mut">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          options={[
            { value: "all", label: t.scope_all },
            { value: "mine", label: t.scope_mine },
          ]}
          value={scope}
          onChange={setScope}
        />
        <Segmented
          options={[
            { value: "active", label: t.active_only },
            { value: "all", label: t.include_inactive },
          ]}
          value={includeInactive ? "all" : "active"}
          onChange={(v) => setIncludeInactive(v === "all")}
        />
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.search_placeholder}
          aria-label={t.search_label}
          maxLength={100}
          className="min-w-[180px] max-w-[300px] flex-1 rounded-lg border border-inpB bg-inp px-2.5 py-1.5 text-sm text-tx focus:outline-none"
        />
        {searching && <span className="text-xs text-mut">{t.searching}</span>}
        <div className="flex flex-wrap gap-3.5 text-xs text-mut sm:ml-auto">
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-2.5 w-2.5 rounded-[3px] border border-goldB bg-goldSoft" />
            {t.legend_coordination}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-2.5 w-2.5 rounded-[3px] bg-dShipB" />
            {t.legend_volunteers}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-2.5 w-2.5 rounded-[3px] bg-chip opacity-50" />
            {t.legend_inactive}
          </span>
        </div>
      </div>

      {searchFailed && (
        <p className="rounded-xl bg-dRejB p-3 text-sm text-dRejT" role="alert">
          {t.search_error}
        </p>
      )}

      {groups.length === 0 ? (
        <p className="text-sm text-mut">{t.empty}</p>
      ) : (
        groups.map((g) => (
          <section key={g.countryCode ?? "none"}>
            <h2 className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mut">
              {g.countryCode && <span className="text-base tracking-normal">{flagEmoji(g.countryCode)}</span>}
              {countryLabel(g.countryCode, locale, t.no_country)}
              <span className="rounded-full bg-chip px-2 text-[11px] normal-case tracking-normal">{g.centers.length}</span>
            </h2>
            <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fill,minmax(290px,1fr))]">
              {g.centers.map((c) => (
                // La llave lleva la búsqueda: al cambiarla, lo que se había
                // desplegado en una caja vuelve al adelanto nuevo.
                <CenterCard
                  key={`${c.id}:${result.term ?? ""}`}
                  center={c}
                  currentUserId={currentUserId}
                  query={result.term}
                  t={t}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
