"use server"

import { auth } from "@/auth"
import { apiFetch } from "@/lib/api"
import { revalidateTag } from "next/cache"
import { PUBLIC_PRIORITIES_TAG } from "@/lib/public-priorities"
import type { Campaign, CampaignPriority, PriorityLevel } from "@/types"

export interface CampaignFormData {
  name: string
  origin_country?: string
  destination_country?: string
  description?: string
  start_date?: string
  end_date?: string
  center_ids?: string[]
  is_public?: boolean
}

export async function createCampaignAction(data: CampaignFormData): Promise<Campaign> {
  const session = await auth()
  const campaign = await apiFetch<Campaign>("/v1/campaigns", {
    method: "POST",
    token: session?.accessToken,
    body: JSON.stringify(data),
  })
  revalidateTag("campaigns", "max")
  // /necesidades enseña las prioridades de las campañas públicas: publicar,
  // despublicar o cerrar una cambia qué aparece ahí.
  revalidateTag(PUBLIC_PRIORITIES_TAG, "max")
  return campaign
}

export async function updateCampaignAction(
  id: string,
  data: Partial<CampaignFormData> & { is_active?: boolean }
): Promise<Campaign> {
  const session = await auth()
  const campaign = await apiFetch<Campaign>(`/v1/campaigns/${id}`, {
    method: "PATCH",
    token: session?.accessToken,
    body: JSON.stringify(data),
  })
  revalidateTag("campaigns", "max")
  // /necesidades enseña las prioridades de las campañas públicas: publicar,
  // despublicar o cerrar una cambia qué aparece ahí.
  revalidateTag(PUBLIC_PRIORITIES_TAG, "max")
  return campaign
}

export interface CampaignPriorityInput {
  category: string
  product_type_id?: string | null
  level: PriorityLevel
  note?: string | null
}

/* La ficha pública cachea con la etiqueta `campaign-<slug>` y /necesidades con
 * la del agregado: sin esto, un cambio de prioridad tardaría hasta cinco
 * minutos en verse en esas páginas. */
function revalidatePublicCampaign(slug: string | null): void {
  revalidateTag(PUBLIC_PRIORITIES_TAG, "max")
  if (slug) revalidateTag(`campaign-${slug}`, "max")
}

export async function setCampaignPriorityAction(
  campaignId: string,
  slug: string | null,
  data: CampaignPriorityInput,
): Promise<CampaignPriority> {
  const session = await auth()
  const priority = await apiFetch<CampaignPriority>(`/v1/campaigns/${campaignId}/priorities`, {
    method: "PUT",
    token: session?.accessToken,
    body: JSON.stringify(data),
  })
  revalidatePublicCampaign(slug)
  return priority
}

export async function clearCampaignPriorityAction(
  campaignId: string,
  slug: string | null,
  priorityId: string,
): Promise<void> {
  const session = await auth()
  await apiFetch<{ ok: boolean }>(`/v1/campaigns/${campaignId}/priorities/${priorityId}`, {
    method: "DELETE",
    token: session?.accessToken,
  })
  revalidatePublicCampaign(slug)
}
