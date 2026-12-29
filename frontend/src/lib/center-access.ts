/* Qué centros opera la administración nacional (Fase 37).
 *
 * Ve todos, pero solo opera los asignados. Lógica pura, fuera de los
 * componentes, para probarla sin DOM. */

export interface AccessFlagged {
  can_manage?: boolean
}

/** Un backend anterior a la Fase 37 no manda la marca: se lee como `true`. */
export function canManage(center: AccessFlagged): boolean {
  return center.can_manage !== false
}

/** Los centros que se pueden elegir como destino de algo que se crea. */
export function operableCenters<T extends AccessFlagged>(centers: readonly T[]): T[] {
  return centers.filter(canManage)
}

export type ManagerErrorKey = "not_found" | "last_manager" | "not_assigned" | "generic"

/** El mensaje que corresponde a un código del backend. */
export function managerErrorKey(code: string | null): ManagerErrorKey {
  switch (code) {
    case "MANAGER_NOT_FOUND":
      return "not_found"
    case "LAST_MANAGER":
      return "last_manager"
    case "CENTER_NOT_ASSIGNED":
      return "not_assigned"
    default:
      return "generic"
  }
}
