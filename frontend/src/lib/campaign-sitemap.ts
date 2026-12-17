import type { MetadataRoute } from "next"

import { localizedChildPath, routeLocales } from "@/lib/routes"

type SitemapEntry = MetadataRoute.Sitemap[number]

/* Entradas del sitemap para las páginas públicas de campaña.
 *
 * Cada campaña existe en los tres idiomas, así que declara sus alternativas
 * hreflang; `expandLocaleEntries` las convierte después en un <url> por idioma.
 * El <loc> base es la versión en español, la de siempre. */
export function campaignSitemapEntries(
  campaigns: readonly { slug: string }[],
  siteUrl: string,
): SitemapEntry[] {
  return campaigns.map((c) => {
    const languages: Record<string, string> = {}
    for (const l of routeLocales("eventos")) {
      languages[l === "pt" ? "pt-BR" : l] = `${siteUrl}${localizedChildPath("eventos", c.slug, l)}`
    }
    return {
      url: `${siteUrl}${localizedChildPath("eventos", c.slug, "es")}`,
      changeFrequency: "daily" as const,
      priority: 0.85,
      alternates: { languages },
    }
  })
}
