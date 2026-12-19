import { apiFetch } from "@/lib/api"
import type { PublicCampaignListItem } from "@/types"

/**
 * Las campañas públicas, o `null` si la API no responde. Como en
 * `fetchPublicPriorities`, la página distingue "no pudimos cargarlas" de
 * "todavía no hay ninguna".
 */
export async function fetchPublicCampaigns(): Promise<PublicCampaignListItem[] | null> {
  try {
    return await apiFetch<PublicCampaignListItem[]>("/v1/public/campaigns", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    return null
  }
}
