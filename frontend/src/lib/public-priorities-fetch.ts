import { apiFetch } from "@/lib/api"
import { PUBLIC_PRIORITIES_TAG } from "@/lib/public-priorities"
import type { PublicPrioritiesOut } from "@/types"

/**
 * Las prioridades de todas las campañas públicas, o `null` si la API no
 * responde. Las páginas distinguen ese caso del vacío: "no pudimos cargarlas"
 * no es lo mismo que "ninguna campaña ha publicado prioridades".
 *
 * Reemplaza a `GET /v1/public/needs` (inventario sellado), que la web dejó de
 * leer: se tomaba como lista de compras y exponía la operación de los centros.
 */
export async function fetchPublicPriorities(): Promise<PublicPrioritiesOut | null> {
  try {
    return await apiFetch<PublicPrioritiesOut>("/v1/public/priorities", {
      next: { revalidate: 300, tags: [PUBLIC_PRIORITIES_TAG] },
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    return null
  }
}
