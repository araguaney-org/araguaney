import type { CampaignPriority, PriorityLevel, ProductCategory, PublicCampaignPriority } from "@/types"

/* Prioridades de una campaña: qué urge, qué se recibe y qué ya sobra.
 *
 * Cualitativas a propósito: nadie puede sostener "faltan 300 frascos" en plena
 * emergencia, y una cifra inventada en una página pública se lee como verdad.
 * El backend las manda ordenadas (nivel, categoría, producto); aquí solo se
 * agrupan sin reordenar, para que el orden viva en un solo lugar. */

export const PRIORITY_LEVELS: readonly PriorityLevel[] = ["URGENT", "ACCEPTED", "ENOUGH"]

/** Mismo orden que `PRODUCT_CATEGORIES` en el backend. */
export const PRIORITY_CATEGORIES: readonly ProductCategory[] = [
  "MEDICINE",
  "MEDICAL_SUPPLY",
  "FOOD",
  "WATER",
  "HYGIENE",
  "TOOL",
  "RESCUE_GEAR",
  "OTHER",
]

/** Largo máximo de la nota; la nota se publica tal cual. */
export const PRIORITY_NOTE_MAX_LENGTH = 140

export interface PriorityGroup<T extends PublicCampaignPriority = PublicCampaignPriority> {
  level: PriorityLevel
  items: T[]
}

export function groupPrioritiesByLevel<T extends PublicCampaignPriority>(
  priorities: readonly T[],
): PriorityGroup<T>[] {
  return PRIORITY_LEVELS.map((level) => ({
    level,
    items: priorities.filter((p) => p.level === level),
  })).filter((group) => group.items.length > 0)
}

/** Las filas de categoría completa, por categoría. */
export function categoryLevels(
  priorities: readonly CampaignPriority[],
): Partial<Record<string, CampaignPriority>> {
  return Object.fromEntries(
    priorities.filter((p) => p.product_type_id === null).map((p) => [p.category, p]),
  )
}

/** Las filas de un producto concreto. */
export function productPriorities(priorities: readonly CampaignPriority[]): CampaignPriority[] {
  return priorities.filter((p) => p.product_type_id !== null)
}

/**
 * La lista con `saved` en su lugar: reemplaza la fila con el mismo id, o la
 * agrega si es nueva. El editor la aplica con lo que devuelve el guardado en
 * vez de esperar a releer la lista, porque esa relectura puede llegar con la
 * versión anterior al cambio y dejar el selector mostrando el nivel viejo.
 */
export function upsertPriority(
  priorities: readonly CampaignPriority[],
  saved: CampaignPriority,
): CampaignPriority[] {
  const exists = priorities.some((p) => p.id === saved.id)
  return exists
    ? priorities.map((p) => (p.id === saved.id ? saved : p))
    : [...priorities, saved]
}

/** La lista sin la fila borrada. */
export function removePriority(
  priorities: readonly CampaignPriority[],
  priorityId: string,
): CampaignPriority[] {
  return priorities.filter((p) => p.id !== priorityId)
}
