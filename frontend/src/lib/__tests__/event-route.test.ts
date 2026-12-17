import { describe, expect, it } from "vitest"

import { campaignSitemapEntries } from "@/lib/campaign-sitemap"
import { countryName, eventSeo } from "@/lib/event-seo"
import { childAlternates } from "@/lib/seo"
import {
  ROUTE_SLUGS,
  localizedChildPath,
  resolveChildSlug,
} from "@/lib/routes"
import { expandLocaleEntries } from "@/lib/sitemap-locales"

/* La página de una campaña existe en los tres idiomas. El slug de la campaña
 * es dato del usuario y no se traduce; lo que cambia es el tramo de la ruta
 * (eventos / events) y el prefijo del idioma. El español sigue sin prefijo, así
 * que las direcciones /eventos/{slug} que ya circulan siguen funcionando. */

describe("event route", () => {
  it("declares its slug in every language", () => {
    expect(ROUTE_SLUGS.eventos).toEqual({ es: "eventos", en: "events", pt: "eventos" })
  })

  it("builds the localized path, keeping Spanish unprefixed", () => {
    expect(localizedChildPath("eventos", "sismo-2026", "es")).toBe("/eventos/sismo-2026")
    expect(localizedChildPath("eventos", "sismo-2026", "en")).toBe("/en/events/sismo-2026")
    expect(localizedChildPath("eventos", "sismo-2026", "pt")).toBe("/pt/eventos/sismo-2026")
  })

  it("encodes the campaign slug", () => {
    expect(localizedChildPath("eventos", "a b", "en")).toBe("/en/events/a%20b")
  })

  it("resolves a localized URL back to the route and its parameter", () => {
    expect(resolveChildSlug("en", "events/sismo-2026")).toEqual({ key: "eventos", child: "sismo-2026" })
    expect(resolveChildSlug("es", "eventos/sismo-2026")).toEqual({ key: "eventos", child: "sismo-2026" })
    expect(resolveChildSlug("pt", "eventos/sismo-2026")).toEqual({ key: "eventos", child: "sismo-2026" })
  })

  it("does not resolve the wrong language's segment or nested paths", () => {
    expect(resolveChildSlug("en", "eventos/sismo-2026")).toBeNull()
    expect(resolveChildSlug("es", "eventos/a/b")).toBeNull()
    expect(resolveChildSlug("es", "eventos")).toBeNull()
    expect(resolveChildSlug("es", "guias/sismo")).toBeNull()
  })

  it("declares hreflang for the three languages and Spanish as x-default", () => {
    expect(childAlternates("eventos", "sismo", "en")).toEqual({
      canonical: "/en/events/sismo",
      languages: {
        es: "/eventos/sismo",
        en: "/en/events/sismo",
        "pt-BR": "/pt/eventos/sismo",
        "x-default": "/eventos/sismo",
      },
    })
  })
})

describe("campaign sitemap entries", () => {
  it("lists a public campaign once per language", () => {
    const urls = expandLocaleEntries(
      campaignSitemapEntries([{ slug: "sismo-2026" }], "https://www.example.test"),
    ).map((e) => e.url)
    expect(urls).toEqual([
      "https://www.example.test/eventos/sismo-2026",
      "https://www.example.test/en/events/sismo-2026",
      "https://www.example.test/pt/eventos/sismo-2026",
    ])
  })
})

describe("event SEO per language", () => {
  it("names the country in the page language", () => {
    expect(countryName("VE", "en")).toBe("Venezuela")
    expect(countryName("DE", "en")).toBe("Germany")
    expect(countryName("DE", "pt")).toBe("Alemanha")
  })

  it("writes title and description in the page language", () => {
    const en = eventSeo({ name: "Sismo 2026", description: null, destination_country: "VE" }, "en")
    expect(en.title).toBe("Sismo 2026: what to donate to Venezuela")
    const pt = eventSeo({ name: "Sismo 2026", description: null, destination_country: "VE" }, "pt")
    expect(pt.title).toBe("Sismo 2026 · Venezuela: o que doar")
  })

  it("keeps Spanish as the default", () => {
    expect(eventSeo({ name: "Sismo", description: null, destination_country: "VE" }).title).toBe(
      "Sismo: qué donar a Venezuela",
    )
  })
})
