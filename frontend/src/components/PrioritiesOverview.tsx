import Link from "next/link"
import { LEVEL_STYLE } from "@/components/CampaignPrioritiesSection"
import { CATEGORY_EMOJI } from "@/lib/event-page-copy"
import type { AggregatedLevel } from "@/lib/public-priorities"
import type { PriorityLevel } from "@/types"

/* Lo que marcan todas las campañas públicas, por nivel, en /necesidades.
 *
 * Cada cosa enlaza a las campañas que la marcan: la prioridad es de una
 * campaña, no del país entero, y quien dona necesita saber a dónde va lo que
 * lleva. Sin cantidades, igual que en la página de cada campaña. */

interface Props {
  levels: readonly AggregatedLevel[]
  levelTitles: Record<PriorityLevel, string>
  categoryLabels: Record<string, string>
  markedBy: string
}

export function PrioritiesOverview({ levels, levelTitles, categoryLabels, markedBy }: Props) {
  return (
    <div className="space-y-4">
      {levels.map((group) => {
        const style = LEVEL_STYLE[group.level]
        return (
          <section
            key={group.level}
            className="rounded-xl px-5 py-4"
            style={{ border: `1px solid ${style.border}`, background: style.background }}
          >
            <h2 className="text-[15px] font-semibold mb-3" style={{ color: style.accent }}>
              {levelTitles[group.level]}
            </h2>
            <ul className="space-y-3">
              {group.items.map((item) => {
                const category = categoryLabels[item.category] ?? item.category
                return (
                  <li key={`${item.category}-${item.product_display_name ?? ""}`} className="flex gap-3">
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
                      <p className="text-sm text-zinc-600">
                        {markedBy}{" "}
                        {item.campaigns.map((campaign, i) => (
                          <span key={campaign.slug}>
                            {i > 0 && ", "}
                            <Link href={campaign.href} style={{ color: "#1F5E8C", fontWeight: 600 }}>
                              {campaign.name}
                            </Link>
                            {campaign.note && <span> ({campaign.note})</span>}
                          </span>
                        ))}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
