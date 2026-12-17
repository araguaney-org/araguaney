// Cuándo una campaña tiene página pública en /eventos/[slug].
//
// Repite las condiciones del backend (`public_campaign_detail`): pública,
// activa, no general y con slug. Si el panel enlazara con menos, mandaría a
// quien administra a un 404 y le haría creer que publicar no funcionó.
import type { Campaign } from "@/types"

type CampaignVisibility = Pick<Campaign, "slug" | "is_active" | "is_general" | "is_public">

/** La general recibe lo que no tiene campaña: no es un evento y nunca se publica. */
export function canBePublic(campaign: Pick<Campaign, "is_general">): boolean {
  return !campaign.is_general
}

/** Dirección de la ficha pública, o `null` si hoy no se puede abrir. */
export function publicPageHref(campaign: CampaignVisibility): string | null {
  if (!campaign.is_public || !campaign.is_active || !canBePublic(campaign) || !campaign.slug) {
    return null
  }
  return `/eventos/${encodeURIComponent(campaign.slug)}`
}
