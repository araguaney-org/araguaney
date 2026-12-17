import type { PublicCampaign } from "@/types"

/* La tarjeta que ve quien recibe el enlace de una campaña en WhatsApp,
 * Facebook, LinkedIn o X. Lo que más le sirve antes de abrirlo es qué urge y
 * a dónde va la ayuda; los logos de estándares no le dicen nada ahí. */

/** Recorta en la última palabra completa y agrega "…"; nunca a media palabra. */
export function truncateAtWord(text: string, max: number): string {
  const clean = text.trim().replace(/\s+/g, " ")
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(" ")
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut
  return `${base.replace(/[\s,;:.·—-]+$/, "")}…`
}

const URGENT_ITEMS_MAX = 3

/** Los nombres de lo urgente, en el orden en que la campaña los publica. */
export function urgentItems(
  campaign: Pick<PublicCampaign, "priorities">,
  categoryLabels: Record<string, string>,
): string[] {
  const names = (campaign.priorities ?? [])
    .filter((p) => p.level === "URGENT")
    .map((p) => p.product_display_name ?? categoryLabels[p.category] ?? p.category)
  return [...new Set(names)].slice(0, URGENT_ITEMS_MAX)
}

export interface CampaignCardParams {
  urgentLabel?: string
  urgent?: string
  destination?: string
}

/** Parámetros extra de /og para la tarjeta de una campaña. */
export function campaignCardParams(
  campaign: Pick<PublicCampaign, "priorities">,
  categoryLabels: Record<string, string>,
  urgentLabel: string,
  destination: string | null,
): CampaignCardParams {
  const items = urgentItems(campaign, categoryLabels)
  return {
    ...(items.length ? { urgentLabel, urgent: items.join(" · ") } : {}),
    ...(destination ? { destination } : {}),
  }
}
