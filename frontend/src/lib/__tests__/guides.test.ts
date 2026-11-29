import { describe, expect, it } from "vitest"

import { ALL_GUIDES, FOOTER_GUIDE_KEYS, GUIDE_DEFINITIONS, guideBySlug } from "@/content/guides/registry"
import type { GuideBlock } from "@/content/guides/types"
import { CONTENT_DATES } from "@/lib/content-dates"
import { footerGuideLinks } from "@/lib/footer-links"
import { LOCALES, ROUTE_KEYS, localizedPath, resolveSlug, routeLocales } from "@/lib/routes"

/* Las guías existen en los tres idiomas (Fase 33). Una guía a medio traducir no
 * falla en el build: sale con un campo vacío o con el texto de otro idioma, y
 * nadie lo nota hasta que un buscador lo indexa. Estas pruebas lo atrapan antes. */

function blockText(block: GuideBlock): string[] {
  switch (block.kind) {
    case "p":
    case "callout":
      return [block.text, block.kind === "callout" ? (block.title ?? "") : ""]
    case "list":
    case "checklist":
      return [...block.items]
    case "cards":
      return block.items.flatMap((c) => [c.title, c.desc])
    case "table":
      return [...block.head, ...block.rows.flat()]
  }
}

describe("guide catalog", () => {
  it("lists every guide route exactly once", () => {
    const routes = ROUTE_KEYS.filter((k) => k.startsWith("guias/"))
    expect(ALL_GUIDES.map((g) => g.key).sort()).toEqual([...routes].sort())
  })

  it("every guide exists in every language", () => {
    for (const guide of ALL_GUIDES) {
      expect(routeLocales(guide.key)).toEqual(LOCALES)
      for (const locale of LOCALES) {
        expect(guide.title[locale], `${guide.key} ${locale}`).toBeTruthy()
        expect(guide.desc[locale], `${guide.key} ${locale}`).toBeTruthy()
      }
    }
  })

  it("every guide carries its dates", () => {
    for (const guide of ALL_GUIDES) expect(CONTENT_DATES[guide.key], guide.key).toBeDefined()
  })

  it("the localized slug of a data guide resolves back to it", () => {
    for (const guide of GUIDE_DEFINITIONS) {
      for (const locale of LOCALES) {
        const path = localizedPath(guide.key, locale)
        const slug = locale === "es" ? path.slice(1) : path.slice(locale.length + 2)
        expect(resolveSlug(locale, slug)).toBe(guide.key)
      }
      expect(guideBySlug(guide.key.replace(/^guias\//, ""))).toBe(guide)
    }
  })
})

describe("data guides", () => {
  for (const guide of GUIDE_DEFINITIONS) {
    describe(guide.key, () => {
      it("has the same shape in every language", () => {
        const [es, ...others] = LOCALES.map((l) => guide.content[l])
        for (const other of others) {
          expect(other.sections.map((s) => s.blocks.map((b) => b.kind))).toEqual(
            es.sections.map((s) => s.blocks.map((b) => b.kind)),
          )
          expect(other.faq).toHaveLength(es.faq.length)
        }
      })

      it("has no empty text and no em dash used as an aside", () => {
        for (const locale of LOCALES) {
          const c = guide.content[locale]
          const texts = [
            c.title,
            c.description,
            c.shortTitle,
            c.cardDesc,
            c.intro,
            ...c.sections.flatMap((s) => [s.h2, ...s.blocks.flatMap(blockText)]),
            ...c.faq.flatMap((f) => [f.q, f.a]),
          ].filter((t) => t !== "")
          for (const text of texts) {
            expect(text.trim(), `${guide.key} ${locale}`).not.toBe("")
            expect(text, `${guide.key} ${locale}: ${text}`).not.toContain("—")
          }
        }
      })

      it("has a description search engines will show whole", () => {
        for (const locale of LOCALES) {
          const { description } = guide.content[locale]
          expect(description.length, `${guide.key} ${locale}`).toBeGreaterThanOrEqual(100)
          expect(description.length, `${guide.key} ${locale}`).toBeLessThanOrEqual(175)
        }
      })

      it("links only to guides that exist, never to itself", () => {
        const keys = new Set(ALL_GUIDES.map((g) => g.key))
        for (const key of guide.related) {
          expect(keys.has(key), key).toBe(true)
          expect(key).not.toBe(guide.key)
        }
      })
    })
  }
})

describe("footer guides", () => {
  it("follow the language of the page", () => {
    for (const locale of LOCALES) {
      const links = footerGuideLinks(locale)
      expect(links).toHaveLength(FOOTER_GUIDE_KEYS.length)
      for (const [i, link] of links.entries()) {
        expect(link.href).toBe(localizedPath(FOOTER_GUIDE_KEYS[i], locale))
      }
    }
    expect(footerGuideLinks("pt")[0]).toEqual({ href: "/pt/guias/o-que-pode-ser-doado", label: "O que pode ser doado" })
    expect(footerGuideLinks("en")[0].href).toBe("/en/guides/what-can-be-donated")
  })

  it("falls back to Spanish for a segment that is not a language", () => {
    expect(footerGuideLinks("favicon.svg")).toEqual(footerGuideLinks("es"))
  })
})
