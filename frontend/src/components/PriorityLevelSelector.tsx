"use client"

import { PRIORITY_LEVELS } from "@/lib/campaign-priorities"
import type { PriorityLevel } from "@/types"

/* Selector de nivel de una prioridad: un clic cambia el nivel. `allowUnset`
 * agrega "sin definir", que borra la fila (la categoría deja de aparecer en la
 * página pública). */

const ACTIVE_CLASS: Record<PriorityLevel | "UNSET", string> = {
  URGENT: "bg-dRejB text-dRejT border-dRejB",
  ACCEPTED: "bg-dSealB text-dSealT border-dSealB",
  ENOUGH: "bg-chip text-tx border-cardB",
  UNSET: "bg-card2 text-tx border-cardB",
}

interface PriorityLevelSelectorProps {
  value: PriorityLevel | null
  labels: Record<PriorityLevel | "UNSET", string>
  onChange: (level: PriorityLevel | null) => void
  allowUnset?: boolean
  disabled?: boolean
  name: string
}

export function PriorityLevelSelector({
  value,
  labels,
  onChange,
  allowUnset = true,
  disabled = false,
  name,
}: PriorityLevelSelectorProps) {
  const options: (PriorityLevel | "UNSET")[] = allowUnset ? ["UNSET", ...PRIORITY_LEVELS] : [...PRIORITY_LEVELS]
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const selected = option === "UNSET" ? value === null : value === option
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => {
              if (!selected) onChange(option === "UNSET" ? null : option)
            }}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition disabled:opacity-50 ${
              selected ? ACTIVE_CLASS[option] : "border-cardB text-mut hover:bg-card2"
            }`}
          >
            {labels[option]}
          </button>
        )
      })}
    </div>
  )
}
