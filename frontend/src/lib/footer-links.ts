import { FOOTER_GUIDE_KEYS, guideListing } from "@/content/guides/registry"
import { localizedPath, resolveLocale, type Locale, type RouteKey } from "@/lib/routes"

/** Enlaces de contenido del pie de página.
 *
 * El pie aparece en todas las páginas públicas, así que lo que enlaza es lo
 * que un buscador encuentra desde cualquier punto del sitio. Antes solo llevaba
 * a páginas institucionales y legales, y las páginas centrales de contenido
 * quedaban a uno o dos saltos de casi todo: en Search Console aparecían como
 * "descubiertas, sin indexar", sin una sola página que las refiriera, aunque
 * estuvieran en el sitemap.
 *
 * Cada entrada es una página central que a su vez enlaza a sus hijas: las guías,
 * las necesidades por categoría y, desde ayuda humanitaria, los escenarios. No
 * hace falta enlazar cada hija desde aquí; basta con que ninguna quede lejos.
 */
const RESOURCE_KEYS: readonly { key: RouteKey; label: Record<Locale, string> }[] = [
  { key: "guias", label: { es: "Guías", en: "Guides", pt: "Guias" } },
  { key: "necesidades", label: { es: "Necesidades", en: "Needs", pt: "Necessidades (em espanhol)" } },
  { key: "ayuda-humanitaria", label: { es: "Ayuda humanitaria", en: "Humanitarian aid", pt: "Ajuda humanitária (em espanhol)" } },
  {
    key: "centro-de-acopio-mexico",
    label: {
      es: "Centros de acopio en México",
      en: "Collection centers in Mexico",
      pt: "Centros de coleta no México (em espanhol)",
    },
  },
  { key: "glosario", label: { es: "Glosario", en: "Glossary", pt: "Glossário (em espanhol)" } },
]

export interface FooterLink {
  href: string
  label: string
}

export function footerResourceLinks(locale: string): FooterLink[] {
  const safe = resolveLocale(locale)
  return RESOURCE_KEYS.map(({ key, label }) => ({
    href: localizedPath(key, safe),
    label: label[safe],
  }))
}

/** Las guías destacadas del pie, en el idioma de la página.
 *
 * Desde la Fase 33 cada guía existe en español, inglés y portugués, así que el
 * enlace y su texto siguen al idioma en que se navega: quien lee en portugués
 * llega a la guía en portugués, no a la española con un aviso. */
export function footerGuideLinks(locale: string): FooterLink[] {
  const safe = resolveLocale(locale)
  return FOOTER_GUIDE_KEYS.flatMap((key) => {
    const listing = guideListing(key)
    return listing ? [{ href: localizedPath(key, safe), label: listing.shortTitle[safe] }] : []
  })
}
