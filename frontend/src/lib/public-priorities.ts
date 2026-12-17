import { PRIORITY_CATEGORIES, PRIORITY_LEVELS } from "@/lib/campaign-priorities"
import { localizedChildPath } from "@/lib/routes"
import type { PriorityLevel, PublicCampaignPriorities, PublicCampaignPriority } from "@/types"

/* Lo que marcan todas las campañas públicas, para /necesidades y sus páginas por
 * categoría.
 *
 * Las páginas públicas enseñan prioridades, nunca inventario: el stock sellado
 * se leía como lista de compras (lo que más hay parecía lo que más falta) y
 * exponía la operación de los centros. Aquí se cruzan las prioridades de varias
 * campañas: cada cosa marcada aparece una vez por nivel, con un enlace a cada
 * campaña que la marca. */

/** Etiqueta de caché de `GET /v1/public/priorities` en las páginas que lo leen. */
export const PUBLIC_PRIORITIES_TAG = "public-priorities"

/** Una campaña que marca una cosa, con su nota si la dejó. */
export interface CampaignMark {
  slug: string
  name: string
  href: string
  note: string | null
}

export interface AggregatedPriority {
  category: string
  product_display_name: string | null
  campaigns: CampaignMark[]
}

export interface AggregatedLevel {
  level: PriorityLevel
  items: AggregatedPriority[]
}

const CATEGORY_ORDER = new Map<string, number>(PRIORITY_CATEGORIES.map((c, i) => [c, i]))

function itemKey(priority: PublicCampaignPriority): string {
  // El nombre del producto sin distinguir mayúsculas: dos campañas que piden
  // "Insulina" e "insulina" piden lo mismo.
  return `${priority.category}::${(priority.product_display_name ?? "").toLocaleLowerCase()}`
}

/** Categoría completa antes que sus productos; productos por nombre. */
function compareItems(a: AggregatedPriority, b: AggregatedPriority): number {
  const byCategory =
    (CATEGORY_ORDER.get(a.category) ?? CATEGORY_ORDER.size) -
    (CATEGORY_ORDER.get(b.category) ?? CATEGORY_ORDER.size)
  if (byCategory !== 0) return byCategory
  if (a.product_display_name === null) return b.product_display_name === null ? 0 : -1
  if (b.product_display_name === null) return 1
  return a.product_display_name.localeCompare(b.product_display_name)
}

/**
 * Agrupa por nivel (urgente, se recibe, no traer) lo que marcan las campañas.
 * Las campañas llegan de la más reciente a la más vieja y ese orden se respeta
 * en los enlaces de cada cosa. Un nivel sin nada no aparece.
 */
export function aggregatePriorities(
  campaigns: readonly PublicCampaignPriorities[],
  locale: string,
): AggregatedLevel[] {
  const levels = new Map<PriorityLevel, Map<string, AggregatedPriority>>(
    PRIORITY_LEVELS.map((level) => [level, new Map()]),
  )
  for (const campaign of campaigns) {
    const href = localizedChildPath("eventos", campaign.slug, locale)
    for (const priority of campaign.priorities) {
      const items = levels.get(priority.level)
      if (!items) continue
      const key = itemKey(priority)
      const existing = items.get(key)
      const mark: CampaignMark = { slug: campaign.slug, name: campaign.name, href, note: priority.note }
      if (!existing) {
        items.set(key, {
          category: priority.category,
          product_display_name: priority.product_display_name,
          campaigns: [mark],
        })
      } else if (!existing.campaigns.some((c) => c.slug === campaign.slug)) {
        items.set(key, { ...existing, campaigns: [...existing.campaigns, mark] })
      }
    }
  }
  return PRIORITY_LEVELS.map((level) => ({
    level,
    items: [...(levels.get(level)?.values() ?? [])].sort(compareItems),
  })).filter((group) => group.items.length > 0)
}

/** Lo que una campaña marca dentro de una categoría, para la página de esa categoría. */
export interface CampaignCategoryPriorities {
  slug: string
  name: string
  href: string
  priorities: PublicCampaignPriority[]
}

/**
 * Las campañas que marcan algo de `category`, con solo esas filas. El orden de
 * las filas es el que manda el backend (nivel, categoría, producto).
 */
export function prioritiesForCategory(
  campaigns: readonly PublicCampaignPriorities[],
  category: string,
  locale: string,
): CampaignCategoryPriorities[] {
  return campaigns
    .map((campaign) => ({
      slug: campaign.slug,
      name: campaign.name,
      href: localizedChildPath("eventos", campaign.slug, locale),
      priorities: campaign.priorities.filter((p) => p.category === category),
    }))
    .filter((campaign) => campaign.priorities.length > 0)
}
