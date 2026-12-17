import { groupPrioritiesByLevel } from "@/lib/campaign-priorities"
import { CATEGORY_EMOJI, type EventPageCopy } from "@/lib/event-page-copy"
import type { PriorityLevel, PublicCampaignPriority } from "@/types"

/* Sección "Qué se necesita" de la página pública de una campaña.
 *
 * Sin prioridades no se pinta nada: una caja vacía diría que no se necesita
 * nada, que es justo lo contrario de lo que pasa en una emergencia. */

export const LEVEL_STYLE: Record<PriorityLevel, { border: string; background: string; accent: string }> = {
  URGENT: { border: "#E8B4A8", background: "#FDF1EE", accent: "#A63A24" },
  ACCEPTED: { border: "#C9DCC0", background: "#F3F8F0", accent: "#3D6B2C" },
  ENOUGH: { border: "#E2DACB", background: "#F7F4EE", accent: "#6E6557" },
}

interface Props {
  priorities: readonly PublicCampaignPriority[]
  copy: EventPageCopy
  categoryLabels: Record<string, string>
}

export function CampaignPrioritiesSection({ priorities, copy, categoryLabels }: Props) {
  const groups = groupPrioritiesByLevel(priorities)
  if (groups.length === 0) return null

  return (
    <section
      className="px-5 md:px-[46px] py-8 md:py-10"
      style={{ background: "#fff", borderTop: "1px solid #EFE7D6" }}
      aria-labelledby="campaign-priorities"
    >
      <div className="max-w-2xl mx-auto w-full">
        <h2
          id="campaign-priorities"
          className="text-[18px] md:text-[22px]"
          style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, margin: "0 0 4px" }}
        >
          {copy.prioritiesTitle}
        </h2>
        <p className="text-sm text-zinc-500 mb-6">{copy.prioritiesSubtitle}</p>

        <div className="space-y-4">
          {groups.map((group) => {
            const style = LEVEL_STYLE[group.level]
            return (
              <div
                key={group.level}
                className="rounded-xl px-5 py-4"
                style={{ border: `1px solid ${style.border}`, background: style.background }}
              >
                <h3 className="text-[15px] font-semibold mb-2" style={{ color: style.accent }}>
                  {copy.levelTitles[group.level]}
                </h3>
                <ul className="space-y-2">
                  {group.items.map((item, i) => {
                    const category = categoryLabels[item.category] ?? item.category
                    return (
                      <li key={`${item.category}-${item.product_display_name ?? ""}-${i}`} className="flex gap-3">
                        <span className="text-lg leading-6" aria-hidden>
                          {CATEGORY_EMOJI[item.category] ?? "📦"}
                        </span>
                        <div>
                          <p className="font-medium text-zinc-900">
                            {item.product_display_name ?? category}
                            {item.product_display_name && (
                              <span className="text-xs font-normal text-zinc-500"> · {category}</span>
                            )}
                          </p>
                          {item.note && <p className="text-sm text-zinc-600">{item.note}</p>}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
