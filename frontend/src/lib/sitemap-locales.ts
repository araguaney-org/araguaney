import type { MetadataRoute } from "next"

type SitemapEntry = MetadataRoute.Sitemap[number]

/* Una entrada <url> por idioma, no solo por página.
 *
 * El sitemap listaba cada página una sola vez, con su URL en español como
 * <loc> y la inglesa únicamente como alternativa hreflang. Google trata esa
 * alternativa como una pista, no como una URL que deba rastrear, y el
 * 2026-11-28 la inspección de Search Console mostró páginas en inglés con
 * "URL is unknown to Google" semanas después de publicarse: la única guía en
 * inglés indexada era una que se había pedido a mano.
 *
 * La forma que documenta Google es que cada versión tenga su propio <url> y
 * que todas declaren el mismo grupo de alternativas, incluida la propia. Esto
 * convierte cada entrada con alternativas en una entrada por idioma; las que
 * no tienen alternativas (las campañas, que viven en un solo idioma) pasan
 * igual. */
export function expandLocaleEntries(entries: readonly SitemapEntry[]): SitemapEntry[] {
  return entries.flatMap((entry) => {
    const languages = entry.alternates?.languages
    if (!languages) return [entry]
    const urls = Object.values(languages).filter((u): u is string => typeof u === "string")
    if (urls.length === 0) return [entry]
    // La URL original va primero y cada URL aparece una sola vez, aunque una
    // ruta sin traducir comparta la misma dirección en los dos idiomas.
    const unique = [...new Set([entry.url, ...urls])]
    return unique.map((url) => ({ ...entry, url }))
  })
}
