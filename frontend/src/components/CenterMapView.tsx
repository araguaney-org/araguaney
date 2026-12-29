"use client"

/* El mapa de centros (Fase 38): cajas por país con responsables y gente.
 *
 * Solo consulta. La lógica de filtros vive en `@/lib/center-map` para
 * probarla sin DOM; aquí solo se pinta. */

import Link from "next/link"
import { useMemo, useState } from "react"

import { useDict, useLocale } from "@/context/DictionaryContext"
import {
  filterCenters,
  groupByCountry,
  initials,
  splitByRole,
  summarize,
  type MapScope,
} from "@/lib/center-map"
import { flagEmoji } from "@/lib/countries"
import { pluralWord } from "@/lib/plural"
import type { CenterMapCenter, CenterMapPerson } from "@/types"

/** Cuántas personas por grupo se enseñan antes del «+N más». */
const VISIBLE_PEOPLE = 6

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

function PersonChip({ person, kind, t }: { person: CenterMapPerson; kind: "coord" | "vol"; t: Labels }) {
  const name = person.name ?? "—"
  const avatar =
    kind === "coord"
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

function PeopleGroup({
  label,
  people,
  kind,
  t,
}: {
  label: string
  people: CenterMapPerson[]
  kind: "coord" | "vol"
  t: Labels
}) {
  const [expanded, setExpanded] = useState(false)
  const active = people.filter((p) => p.is_active).length
  const shown = expanded ? people : people.slice(0, VISIBLE_PEOPLE)
  const hidden = people.length - shown.length
  const count =
    active === people.length
      ? String(active)
      : t.active_of.replace("{active}", String(active)).replace("{total}", String(people.length))

  return (
    <div>
      <div className="mb-1.5 flex justify-between text-[11px] font-semibold uppercase tracking-wide text-mut">
        <span>{label}</span>
        <span>{count}</span>
      </div>
      {people.length === 0 ? (
        <p className="text-xs italic text-fnt">{t.no_people}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {shown.map((p) => (
            <PersonChip key={p.id} person={p} kind={kind} t={t} />
          ))}
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="rounded-full border border-dashed border-inpB px-2.5 py-[3px] text-xs text-mut"
            >
              {t.more.replace("{n}", String(hidden))}
            </button>
          )}
          {expanded && people.length > VISIBLE_PEOPLE && (
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="rounded-full border border-dashed border-inpB px-2.5 py-[3px] text-xs text-mut"
            >
              {t.less}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${className}`}>{children}</span>
}

function CenterCard({ center, currentUserId, t }: { center: CenterMapCenter; currentUserId: string; t: Labels }) {
  const { coordinators, volunteers } = splitByRole(center.people)
  const total = center.people.length
  const frame = center.can_manage ? "border-gold ring-1 ring-inset ring-goldB" : "border-cardB"

  return (
    <article className={`flex flex-col gap-2.5 rounded-2xl border bg-card p-3.5 ${frame} ${center.is_active ? "" : "opacity-60"}`}>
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

      <PeopleGroup label={t.coordination} people={coordinators} kind="coord" t={t} />
      <PeopleGroup label={t.volunteers} people={volunteers} kind="vol" t={t} />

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

export function CenterMapView({ centers, currentUserId }: CenterMapViewProps) {
  const t = useDict().dashboard.center_map
  const locale = useLocale()
  const [scope, setScope] = useState<MapScope>("all")
  const [includeInactive, setIncludeInactive] = useState(false)
  const [query, setQuery] = useState("")

  const visible = useMemo(
    () => filterCenters(centers, { scope, includeInactive, query }),
    [centers, scope, includeInactive, query],
  )
  const groups = useMemo(() => groupByCountry(visible), [visible])
  const stats = summarize(visible)

  if (centers.length === 0) {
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
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search_placeholder}
          aria-label={t.search_label}
          maxLength={100}
          className="min-w-[180px] max-w-[300px] flex-1 rounded-lg border border-inpB bg-inp px-2.5 py-1.5 text-sm text-tx focus:outline-none"
        />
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
                <CenterCard key={c.id} center={c} currentUserId={currentUserId} t={t} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
