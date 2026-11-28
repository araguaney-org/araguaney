import { describe, expect, it } from "vitest"

import { expandLocaleEntries } from "@/lib/sitemap-locales"

const ES = "https://www.araguaney.org/guias"
const EN = "https://www.araguaney.org/en/guides"

describe("expandLocaleEntries", () => {
  it("lists every language version as its own url, with the same alternates", () => {
    const languages = { es: ES, en: EN }
    const out = expandLocaleEntries([
      { url: ES, priority: 0.8, changeFrequency: "monthly", alternates: { languages } },
    ])

    expect(out.map((e) => e.url)).toEqual([ES, EN])
    for (const entry of out) {
      expect(entry.alternates?.languages).toEqual(languages)
      expect(entry.priority).toBe(0.8)
      expect(entry.changeFrequency).toBe("monthly")
    }
  })

  it("leaves entries without alternates untouched", () => {
    const campaign = { url: "https://www.araguaney.org/eventos/sismo-2026", priority: 0.85 }
    expect(expandLocaleEntries([campaign])).toEqual([campaign])
  })

  it("never repeats a url when two languages share it", () => {
    const out = expandLocaleEntries([
      { url: ES, alternates: { languages: { es: ES, en: ES } } },
    ])
    expect(out.map((e) => e.url)).toEqual([ES])
  })
})
