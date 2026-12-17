import type { NationalDashboardOut } from "@/types"

export interface StudioStatLabels {
  stat_active_centers: string
  stat_sealed_boxes: string
  stat_shipments_sent: string
  stat_active_categories: string
}

export interface StudioStatCard {
  label: string
  value: number
}

/**
 * Tarjetas del inicio de /studio a partir de `GET /v1/dashboard/national`.
 *
 * Las cifras viven dentro de `totals`, no en la raíz de la respuesta. Leerlas
 * en la raíz dejaba las tarjetas en blanco sin ningún error visible, así que
 * la lectura se hace aquí y la prueba fija la forma de la respuesta.
 */
export function studioStatCards(
  data: NationalDashboardOut,
  t: StudioStatLabels,
): StudioStatCard[] {
  return [
    { label: t.stat_active_centers, value: data.totals.active_centers },
    { label: t.stat_sealed_boxes, value: data.totals.total_boxes_sealed },
    { label: t.stat_shipments_sent, value: data.totals.total_shipments_sent },
    { label: t.stat_active_categories, value: data.by_category.length },
  ]
}
