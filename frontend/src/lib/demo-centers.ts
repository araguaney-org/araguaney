/* Lógica pura de la pantalla de centros de demostración (`/studio/centers`).
 *
 * Vive fuera del componente para probarla sin DOM: la tabla solo pinta lo que
 * estas funciones deciden. */

export interface DemoFlagged {
  id: string
  is_demo: boolean
}

/** Sustituye un centro por su versión del servidor, sin mutar la lista. */
export function replaceCenter<T extends DemoFlagged>(rows: readonly T[], updated: T): T[] {
  return rows.map((row) => (row.id === updated.id ? updated : row))
}

/** Lo que el interruptor va a pedir: siempre lo contrario de lo que hay. */
export function nextDemoValue(row: DemoFlagged): boolean {
  return !row.is_demo
}

/** "1 centro de demostración" / "3 centros de demostración"; vacío si no hay ninguno. */
export function demoCountLabel(
  rows: readonly DemoFlagged[],
  labels: { one: string; other: string },
): string {
  const count = rows.filter((row) => row.is_demo).length
  if (count === 0) return ""
  return count === 1 ? labels.one : labels.other.replace("{count}", String(count))
}
