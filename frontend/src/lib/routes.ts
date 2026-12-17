// Locale constants live here (not in i18n.ts) because this module is imported
// by the middleware (edge runtime) and client components — it must NOT pull in
// `server-only`. i18n.ts re-exports these for server code.
export type Locale = "es" | "en" | "pt"
export const LOCALES: Locale[] = ["es", "en", "pt"]
export const DEFAULT_LOCALE: Locale = "es"

/* Los idiomas en los que existe el sitio público completo.
 *
 * Desde la Fase 34 son los tres: el portugués (pt-BR) dejó de limitarse al
 * panel, a las páginas que enlaza la app nativa y a las guías, y cubre también
 * las páginas públicas. `SiteLocale` se conserva como alias de `Locale` para no
 * reescribir cada firma; una ruta sin slug `pt` en `ROUTE_SLUGS` sigue
 * redirigiendo a su versión en español. */
export type SiteLocale = Locale
export const SITE_LOCALES: SiteLocale[] = LOCALES

export function resolveSiteLocale(value: string | undefined): SiteLocale {
  return resolveLocale(value)
}

/** Etiqueta BCP 47 de cada idioma, para `<html lang>`, hreflang y `Intl`. */
export const LOCALE_TAGS: Record<Locale, string> = { es: "es-MX", en: "en-US", pt: "pt-BR" }

export function isLocale(v: string): v is Locale {
  return (LOCALES as string[]).includes(v)
}

/* Un idioma utilizable a partir de lo que venga en la URL.
 *
 * El segmento `[lang]` casa con **cualquier** ruta de un solo tramo, así que
 * llegan cosas que no son idiomas: `/favicon.svg` es la más frecuente, porque
 * los navegadores la piden sola. El tipo de los params dice `Locale`, pero eso
 * es una promesa que Next no puede cumplir: en tiempo de ejecución es una
 * cadena cualquiera.
 *
 * Quien pide un idioma inexistente termina en un 404 igual, porque el layout de
 * `[lang]` valida y llama `notFound()`. El problema es que `generateMetadata`
 * de cada página corre **antes** de esa validación, así que sin esta función
 * reventaba ahí: 94 excepciones en una semana, que no rompían ninguna página
 * pero llenaban el registro de errores y escondieron un fallo real durante
 * días.
 *
 * Por eso responde con el idioma por defecto en vez de lanzar: el 404 ya está
 * garantizado más adelante, y lo que se evita aquí es convertir una petición
 * inofensiva en una excepción. */
export function resolveLocale(value: string | undefined): Locale {
  return value && isLocale(value) ? value : DEFAULT_LOCALE
}

// ── Central route map ─────────────────────────────────────────────────────────
// Single source of truth for localized URLs. The KEY is the canonical route id
// (chosen to equal the Spanish slug). Each key maps to a slug per locale.
// Adding a language = add its slug to every entry. Adding a route = add a key.
//
// Only keys listed here are "migrated" — the i18n middleware rewrites their URLs
// into the app/[lang] tree; everything else falls through to its flat page.
// `pt` es opcional: solo lo tienen las rutas que existen en portugués. Una ruta
// sin slug `pt`, pedida con el prefijo /pt, redirige a su versión en español.
export const ROUTE_SLUGS: Record<string, { es: string; en: string; pt?: string }> = {
  "": { es: "", en: "", pt: "" }, // home
  "centro-de-acopio": { es: "centro-de-acopio", en: "collection-center", pt: "centro-de-coleta" },
  "registrar-centro": { es: "registrar-centro", en: "register-center", pt: "cadastrar-centro" },
  donar: { es: "donar", en: "donate", pt: "doar" },
  "donar/confirmar": {
    es: "donar/confirmar",
    en: "donate/confirm",
    pt: "doar/confirmar",
  },
  "registrar-centro/confirmar": {
    es: "registrar-centro/confirmar",
    en: "register-center/confirm",
    pt: "cadastrar-centro/confirmar",
  },
  // Entrada de voluntariado por enlace o QR de un centro. El token viaja como
  // ?t=…: el mapa de rutas es de slugs fijos, y el middleware conserva la query.
  // Ninguna de las dos va al sitemap: sin token no hay nada que indexar.
  unirse: { es: "unirse", en: "join", pt: "participar" },
  "unirse/confirmar": { es: "unirse/confirmar", en: "join/confirm", pt: "participar/confirmar" },
  "ayuda-humanitaria": { es: "ayuda-humanitaria", en: "humanitarian-aid", pt: "ajuda-humanitaria" },
  "alternativa-a-excel-para-donaciones": {
    es: "alternativa-a-excel-para-donaciones",
    en: "donation-spreadsheet-alternative",
    pt: "alternativa-a-planilha-para-doacoes",
  },
  "como-funciona": { es: "como-funciona", en: "how-it-works", pt: "como-funciona" },
  "nosotros": { es: "nosotros", en: "about", pt: "sobre" },
  "centro-de-acopio-mexico": { es: "centro-de-acopio-mexico", en: "collection-center-mexico", pt: "centro-de-coleta-mexico" },
  "preguntas-frecuentes": { es: "preguntas-frecuentes", en: "faq", pt: "perguntas-frequentes" },
  "novedades": { es: "novedades", en: "whats-new", pt: "novidades" },
  "aviso-de-privacidad": { es: "aviso-de-privacidad", en: "privacy", pt: "privacidade" },
  "terminos": { es: "terminos", en: "terms", pt: "termos" },
  "terminos-de-donacion": { es: "terminos-de-donacion", en: "donation-terms", pt: "termos-de-doacao" },
  "politica-de-aceptacion": { es: "politica-de-aceptacion", en: "donation-acceptance-policy", pt: "politica-de-aceitacao" },
  "contacto": { es: "contacto", en: "contact", pt: "contato" },
  "guias": { es: "guias", en: "guides", pt: "guias" },
  "guias/como-organizar-un-centro-de-acopio": {
    es: "guias/como-organizar-un-centro-de-acopio",
    en: "guides/how-to-organize-a-collection-center",
    pt: "guias/como-organizar-um-centro-de-coleta",
  },
  "guias/que-se-puede-donar": {
    es: "guias/que-se-puede-donar",
    en: "guides/what-can-be-donated",
    pt: "guias/o-que-pode-ser-doado",
  },
  "guias/como-preparar-carga-humanitaria-para-aduana": {
    es: "guias/como-preparar-carga-humanitaria-para-aduana",
    en: "guides/how-to-prepare-humanitarian-cargo-for-customs",
    pt: "guias/como-preparar-carga-humanitaria-para-a-alfandega",
  },
  "guias/como-registrar-voluntarios-en-un-centro-de-acopio": {
    es: "guias/como-registrar-voluntarios-en-un-centro-de-acopio",
    en: "guides/how-to-register-volunteers",
    pt: "guias/como-cadastrar-voluntarios",
  },
  "guias/software-gratis-para-gestionar-donaciones-ong": {
    es: "guias/software-gratis-para-gestionar-donaciones-ong",
    en: "guides/free-donation-software-for-ngos",
    pt: "guias/software-gratuito-para-gerenciar-doacoes",
  },
  "guias/sistema-de-inventario-para-damnificados": {
    es: "guias/sistema-de-inventario-para-damnificados",
    en: "guides/inventory-system-for-disaster-relief",
    pt: "guias/sistema-de-estoque-para-desabrigados",
  },
  "guias/inventario-de-donaciones-con-codigo-qr": {
    es: "guias/inventario-de-donaciones-con-codigo-qr",
    en: "guides/qr-code-inventory-for-donations",
    pt: "guias/estoque-de-doacoes-com-qr-code",
  },
  // Guías de la Fase 33: existen en los tres idiomas y las pinta la ruta
  // dinámica guias/[slug] a partir de src/content/guides.
  "guias/que-es-un-centro-de-acopio": {
    es: "guias/que-es-un-centro-de-acopio",
    en: "guides/what-is-a-collection-center",
    pt: "guias/o-que-e-um-centro-de-coleta",
  },
  "guias/que-necesitan-los-damnificados": {
    es: "guias/que-necesitan-los-damnificados",
    en: "guides/what-disaster-victims-need",
    pt: "guias/do-que-os-desabrigados-precisam",
  },
  "guias/despensa-para-damnificados": {
    es: "guias/despensa-para-damnificados",
    en: "guides/food-kit-for-disaster-victims",
    pt: "guias/cesta-basica-para-desabrigados",
  },
  "guias/como-donar-medicamentos": {
    es: "guias/como-donar-medicamentos",
    en: "guides/how-to-donate-medicine",
    pt: "guias/como-doar-medicamentos",
  },
  "guias/que-donar-a-venezuela": {
    es: "guias/que-donar-a-venezuela",
    en: "guides/what-to-donate-to-venezuela",
    pt: "guias/o-que-doar-para-a-venezuela",
  },
  "guias/kit-de-higiene-para-damnificados": {
    es: "guias/kit-de-higiene-para-damnificados",
    en: "guides/hygiene-kit-for-disaster-victims",
    pt: "guias/kit-de-higiene-para-desabrigados",
  },
  "guias/que-donar-en-una-inundacion": {
    es: "guias/que-donar-en-una-inundacion",
    en: "guides/what-to-donate-after-a-flood",
    pt: "guias/o-que-doar-em-enchentes",
  },
  "guias/que-donar-en-desastres-naturales": {
    es: "guias/que-donar-en-desastres-naturales",
    en: "guides/what-to-donate-after-a-natural-disaster",
    pt: "guias/o-que-doar-em-desastres-naturais",
  },
  "guias/que-llevar-a-un-centro-de-acopio": {
    es: "guias/que-llevar-a-un-centro-de-acopio",
    en: "guides/what-to-bring-to-a-collection-center",
    pt: "guias/o-que-levar-a-um-centro-de-coleta",
  },
  "guias/requisitos-para-abrir-un-centro-de-acopio": {
    es: "guias/requisitos-para-abrir-un-centro-de-acopio",
    en: "guides/how-to-open-a-collection-center",
    pt: "guias/como-abrir-um-centro-de-coleta",
  },
  "guias/control-de-donaciones-en-excel": {
    es: "guias/control-de-donaciones-en-excel",
    en: "guides/donation-tracking-spreadsheet",
    pt: "guias/controle-de-doacoes-em-planilha",
  },
  "guias/voluntario-en-un-centro-de-acopio": {
    es: "guias/voluntario-en-un-centro-de-acopio",
    en: "guides/volunteering-at-a-collection-center",
    pt: "guias/voluntario-em-centro-de-coleta",
  },
  "guias/como-ayudar-despues-de-un-desastre": {
    es: "guias/como-ayudar-despues-de-un-desastre",
    en: "guides/how-to-help-after-a-disaster",
    pt: "guias/como-ajudar-depois-de-um-desastre",
  },
  "glosario": { es: "glosario", en: "glossary", pt: "glossario" },
  "necesidades": { es: "necesidades", en: "needs", pt: "necessidades" },
  "necesidades/medicamentos": { es: "necesidades/medicamentos", en: "needs/medicine", pt: "necessidades/medicamentos" },
  "necesidades/insumos-medicos": { es: "necesidades/insumos-medicos", en: "needs/medical-supplies", pt: "necessidades/insumos-medicos" },
  "necesidades/alimentos": { es: "necesidades/alimentos", en: "needs/food", pt: "necessidades/alimentos" },
  "necesidades/agua": { es: "necesidades/agua", en: "needs/water", pt: "necessidades/agua" },
  "necesidades/higiene": { es: "necesidades/higiene", en: "needs/hygiene", pt: "necessidades/higiene" },
  "necesidades/herramientas": { es: "necesidades/herramientas", en: "needs/tools", pt: "necessidades/ferramentas" },
  "necesidades/equipo-de-rescate": { es: "necesidades/equipo-de-rescate", en: "needs/rescue-gear", pt: "necessidades/equipamento-de-resgate" },
  "escenarios/inundaciones": { es: "escenarios/inundaciones", en: "scenarios/floods", pt: "cenarios/enchentes" },
  "escenarios/incendios": { es: "escenarios/incendios", en: "scenarios/fires", pt: "cenarios/incendios" },
  "escenarios/crisis-migratoria": { es: "escenarios/crisis-migratoria", en: "scenarios/migration-crisis", pt: "cenarios/crise-migratoria" },
  "escenarios/sismo": { es: "escenarios/sismo", en: "scenarios/earthquake", pt: "cenarios/terremoto" },
  // Página de una campaña: solo existen sus hijas, /eventos/{slug} (ver
  // CHILD_ROUTE_KEYS). /eventos a secas no tiene página y responde 404, como antes.
  eventos: { es: "eventos", en: "events", pt: "eventos" },
  // More routes migrate here in subs 2d–4 (qr, …).
}

export type RouteKey = keyof typeof ROUTE_SLUGS

export const ROUTE_KEYS = Object.keys(ROUTE_SLUGS) as RouteKey[]

export function isMigrated(key: string): key is RouteKey {
  return key in ROUTE_SLUGS
}

// Build the public, outward-facing path for a route in a locale.
// es (default) → unprefixed: "/centro-de-acopio", ""→"/".
// other locale → prefixed:   "/en/collection-center".
/* Normaliza el idioma antes de indexar.
 *
 * Recibe lo que venga del segmento `[lang]`, que no siempre es un idioma (ver
 * `resolveLocale`). Sin esto, un tramo desconocido produce `undefined` y el
 * fallo aparece más adelante, en quien use el resultado, lejos de la causa. */
export function localizedPath(key: RouteKey, locale: string): string {
  const requested = resolveLocale(locale)
  // Sin versión en ese idioma, la española: un enlace desde una página en
  // portugués a una guía lleva a la guía que sí existe.
  const safe: Locale = ROUTE_SLUGS[key][requested] !== undefined ? requested : DEFAULT_LOCALE
  const slug = ROUTE_SLUGS[key][safe]
  if (safe === DEFAULT_LOCALE) {
    return slug ? `/${slug}` : "/"
  }
  return slug ? `/${safe}/${slug}` : `/${safe}`
}

/** Los idiomas en los que existe una ruta. */
export function routeLocales(key: RouteKey): Locale[] {
  return LOCALES.filter((l) => ROUTE_SLUGS[key][l] !== undefined)
}

// Reverse lookup: a localized slug (as seen in the URL for that locale) → key.
// Returns null when the slug isn't a migrated route for that locale.
export function resolveSlug(locale: Locale, slug: string): RouteKey | null {
  for (const key of ROUTE_KEYS) {
    if (ROUTE_SLUGS[key][locale] === slug) return key
  }
  return null
}

// The canonical (Spanish) slug used inside the app/[lang] tree for a key.
export function canonicalSlug(key: RouteKey): string {
  return ROUTE_SLUGS[key].es
}

/** Enlaces del selector de idioma: la misma ruta en cada idioma que la tiene. */
export function localeLinksFor(key: RouteKey): Partial<Record<Locale, string>> {
  return Object.fromEntries(routeLocales(key).map((l) => [l, localizedPath(key, l)]))
}

// ── Rutas con un tramo dinámico ───────────────────────────────────────────────
// Algunas rutas no tienen un slug fijo por página sino uno que viene de datos:
// /eventos/{slug} es la ficha de una campaña. El tramo de la ruta sí se traduce
// (eventos / events) y lleva el prefijo del idioma; el `{slug}` de la campaña
// es dato del usuario y viaja tal cual.
export const CHILD_ROUTE_KEYS: readonly RouteKey[] = ["eventos"]

/** Dirección pública de una hija de una ruta dinámica en un idioma. */
export function localizedChildPath(key: RouteKey, child: string, locale: string): string {
  return `${localizedPath(key, locale)}/${encodeURIComponent(child)}`
}

/** Los enlaces del selector de idioma para una hija de una ruta dinámica. */
export function childLocaleLinks(key: RouteKey, child: string): Partial<Record<Locale, string>> {
  return Object.fromEntries(routeLocales(key).map((l) => [l, localizedChildPath(key, child, l)]))
}

/* De una URL ya sin prefijo de idioma a la ruta dinámica y su parámetro.
 *
 * Solo un tramo de parámetro: /eventos/a/b no es una campaña. El parámetro se
 * devuelve como viene en la URL (codificado); quien reescribe lo pasa igual. */
export function resolveChildSlug(
  locale: Locale,
  slug: string,
): { key: RouteKey; child: string } | null {
  for (const key of CHILD_ROUTE_KEYS) {
    const base = ROUTE_SLUGS[key][locale]
    if (base === undefined || !slug.startsWith(`${base}/`)) continue
    const child = slug.slice(base.length + 1)
    if (child !== "" && !child.includes("/")) return { key, child }
  }
  return null
}
