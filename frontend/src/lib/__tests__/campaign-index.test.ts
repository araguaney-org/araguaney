import { describe, expect, it } from "vitest"

import { campaignIndexEntries } from "@/lib/campaign-index"
import type { PublicCampaignPriorities } from "@/types"

/* El índice /eventos lista todas las campañas públicas, con o sin prioridades,
 * y de cada una enseña solo lo urgente: nunca inventario. */

const LABELS = { MEDICINE: "Medicamentos", WATER: "Agua", FOOD: "Alimentos" }

const campaigns = [
  { slug: "sismo-2026", name: "Sismo 2026", destination_country: "VE" },
  { slug: "lluvias", name: "Lluvias", destination_country: null },
]

const priorities: PublicCampaignPriorities[] = [
  {
    slug: "sismo-2026",
    name: "Sismo 2026",
    destination_country: "VE",
    priorities: [
      { level: "URGENT", category: "MEDICINE", product_display_name: null, note: null },
      { level: "ACCEPTED", category: "FOOD", product_display_name: null, note: null },
      { level: "URGENT", category: "WATER", product_display_name: null, note: null },
    ],
  },
]

describe("campaignIndexEntries", () => {
  it("keeps every campaign, in the order the API sends them", () => {
    const entries = campaignIndexEntries(campaigns, priorities, LABELS, "es")
    expect(entries.map((e) => e.slug)).toEqual(["sismo-2026", "lluvias"])
  })

  it("shows only what is urgent", () => {
    const [sismo, lluvias] = campaignIndexEntries(campaigns, priorities, LABELS, "es")
    expect(sismo.urgent).toEqual(["Medicamentos", "Agua"])
    expect(lluvias.urgent).toEqual([])
  })

  it("links to the campaign page in the reader's language", () => {
    expect(campaignIndexEntries(campaigns, [], LABELS, "en")[0].href).toBe("/en/events/sismo-2026")
    expect(campaignIndexEntries(campaigns, [], LABELS, "pt")[0].href).toBe("/pt/eventos/sismo-2026")
    expect(campaignIndexEntries(campaigns, [], LABELS, "es")[0].href).toBe("/eventos/sismo-2026")
  })

  it("names the destination country in the reader's language, or nothing", () => {
    const [sismo, lluvias] = campaignIndexEntries(campaigns, [], LABELS, "en")
    expect(sismo.country).toBe("Venezuela")
    expect(lluvias.country).toBeNull()
  })
})
