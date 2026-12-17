// Título y descripción de la ficha pública de una campaña (/eventos/[slug]).
//
// La gente no busca el nombre interno de una campaña: busca "qué donar a
// Turquía" o "centros de acopio para Filipinas". El país destino es lo que
// conecta la ficha con esas búsquedas, y sirve igual para cualquier país: la
// aplicación es global y no está atada al evento que le dio origen.
//
// La ficha existe en español, inglés y portugués. El nombre y la descripción de
// la campaña son texto que captura la coordinación en un solo idioma y se
// enseñan tal cual; lo que se traduce es el texto que los rodea.
import { type Locale, LOCALE_TAGS, resolveLocale } from "@/lib/routes"

const ISO_ALPHA2 = /^[A-Za-z]{2}$/

const REGION_NAMES: Record<Locale, Intl.DisplayNames> = {
  es: new Intl.DisplayNames([LOCALE_TAGS.es], { type: "region" }),
  en: new Intl.DisplayNames([LOCALE_TAGS.en], { type: "region" }),
  pt: new Intl.DisplayNames([LOCALE_TAGS.pt], { type: "region" }),
}

export interface EventSeoInput {
  name: string
  description: string | null
  destination_country: string | null
}

export interface EventSeo {
  title: string
  description: string
  country: string | null
}

/** Nombre del país en el idioma pedido a partir de su código ISO 3166-1 alfa-2. */
export function countryName(code: string | null, locale: string = "es"): string | null {
  if (!code || !ISO_ALPHA2.test(code)) return null
  const upper = code.toUpperCase()
  const name = REGION_NAMES[resolveLocale(locale)].of(upper)
  // Un código válido en forma pero sin país asignado vuelve tal cual.
  return name && name !== upper ? name : null
}

interface SeoCopy {
  noCountryTitle: (name: string) => string
  noCountryDescription: (name: string) => string
  titleWithCountryInName: (name: string) => string
  title: (name: string, country: string) => string
  description: (country: string) => string
}

const COPY: Record<Locale, SeoCopy> = {
  es: {
    noCountryTitle: (name) => `Qué falta: ${name}`,
    noCountryDescription: (name) =>
      `Inventario de ayuda humanitaria disponible para ${name}, actualizado en tiempo real.`,
    titleWithCountryInName: (name) => `${name}: qué donar y qué falta`,
    title: (name, country) => `${name}: qué donar a ${country}`,
    description: (country) =>
      `Qué donar a ${country} y qué ya tienen los centros de acopio que preparan esta ayuda humanitaria, actualizado en tiempo real.`,
  },
  en: {
    noCountryTitle: (name) => `What's needed: ${name}`,
    noCountryDescription: (name) =>
      `Humanitarian aid priorities and collected supplies for ${name}, updated in real time.`,
    titleWithCountryInName: (name) => `${name}: what to donate and what's needed`,
    title: (name, country) => `${name}: what to donate to ${country}`,
    description: (country) =>
      `What to donate to ${country} and what the collection centers preparing this humanitarian aid already have, updated in real time.`,
  },
  pt: {
    // Sem "para a/o <país>": o artigo muda com cada país, e errar o artigo
    // num título soa pior do que evitá-lo.
    noCountryTitle: (name) => `O que falta: ${name}`,
    noCountryDescription: (name) =>
      `Prioridades e doações já arrecadadas para ${name}, atualizadas em tempo real.`,
    titleWithCountryInName: (name) => `${name}: o que doar e o que falta`,
    title: (name, country) => `${name} · ${country}: o que doar`,
    description: (country) =>
      `Destino: ${country}. O que doar e o que os centros de coleta que preparam esta ajuda humanitária já têm, atualizado em tempo real.`,
  },
}

export function eventSeo(campaign: EventSeoInput, locale: string = "es"): EventSeo {
  const copy = COPY[resolveLocale(locale)]
  const country = countryName(campaign.destination_country, locale)

  if (!country) {
    return {
      title: copy.noCountryTitle(campaign.name),
      description: campaign.description ?? copy.noCountryDescription(campaign.name),
      country: null,
    }
  }

  const nameHasCountry = campaign.name.toLowerCase().includes(country.toLowerCase())
  return {
    title: nameHasCountry ? copy.titleWithCountryInName(campaign.name) : copy.title(campaign.name, country),
    description: campaign.description ?? copy.description(country),
    country,
  }
}
