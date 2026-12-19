import { type SiteLocale, localizedChildPath } from "@/lib/routes"
import { countryName } from "@/lib/event-seo"
import { urgentItems } from "@/lib/share-card"
import type { PublicCampaignListItem, PublicCampaignPriorities } from "@/types"

/* Lo que enseña cada tarjeta del índice público /eventos.
 *
 * El listado viene de `GET /v1/public/campaigns` (las mismas campañas que el
 * sitemap) y lo urgente de `GET /v1/public/priorities`. Una campaña sin
 * prioridades publicadas sigue en el índice: tiene página y centros aunque
 * todavía no marque nada. Nunca se usa inventario: ver CLAUDE.md, "Las páginas
 * públicas enseñan prioridades, nunca inventario". */

export interface CampaignIndexEntry {
  slug: string
  name: string
  href: string
  country: string | null
  urgent: string[]
}

export function campaignIndexEntries(
  campaigns: readonly PublicCampaignListItem[],
  priorities: readonly PublicCampaignPriorities[],
  categoryLabels: Record<string, string>,
  locale: SiteLocale,
): CampaignIndexEntry[] {
  const bySlug = new Map(priorities.map((c) => [c.slug, c]))
  return campaigns.map((campaign) => ({
    slug: campaign.slug,
    name: campaign.name,
    href: localizedChildPath("eventos", campaign.slug, locale),
    country: countryName(campaign.destination_country, locale),
    urgent: urgentItems(bySlug.get(campaign.slug) ?? { priorities: [] }, categoryLabels),
  }))
}
