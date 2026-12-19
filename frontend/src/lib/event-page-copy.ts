import type { Locale } from "@/lib/routes"
import type { PriorityLevel } from "@/types"

/* Texto fijo de la página pública de una campaña (/eventos/[slug]) en los tres
 * idiomas. El nombre y la descripción de la campaña no pasan por aquí: los
 * escribe la coordinación en un idioma y se enseñan tal cual.
 *
 * La página no enseña inventario (lo ya reunido en cajas selladas): se leía
 * como lista de compras y exponía la operación de los centros. Lo que guía a
 * quien dona son las prioridades. */

export interface EventPageCopy {
  eyebrow: string
  crumbHome: string
  /** Migaja y enlace al índice /eventos. */
  crumbCampaigns: string
  allCampaigns: string
  notFound: string
  prioritiesTitle: string
  prioritiesSubtitle: string
  levelTitles: Record<PriorityLevel, string>
  /** En lugar de las prioridades, mientras la campaña no publique ninguna. */
  prioritiesEmpty: string
  whereTitle: string
  whereBody: string
  whatCanBeDonated: string
  noCentersYet: string
  addYourCenter: string
  whatToDonateTitle: (country: string) => string
  whatToDonateBody: string
  whatToDonateGuide: string
  ctaAddCenter: string
  ctaHowItWorks: string
  ctaMeet: string
}

export const EVENT_PAGE_COPY: Record<Locale, EventPageCopy> = {
  es: {
    eyebrow: "Ayuda humanitaria",
    crumbHome: "Inicio",
    crumbCampaigns: "Campañas",
    allCampaigns: "← Todas las campañas",
    notFound: "Campaña no encontrada",
    prioritiesTitle: "Qué se necesita",
    prioritiesSubtitle:
      "Lo que la coordinación de la campaña marca hoy. Sin cantidades: cambia conforme llegan las donaciones.",
    levelTitles: {
      URGENT: "Se necesita con urgencia",
      ACCEPTED: "También se recibe",
      ENOUGH: "No traer por ahora (ya hay suficiente)",
    },
    prioritiesEmpty:
      "La coordinación de esta campaña todavía no ha publicado sus prioridades. Mientras tanto, la guía general explica qué se puede donar en un centro de acopio.",
    whereTitle: "Dónde llevar tu donación",
    whereBody:
      "Centros de acopio que participan en esta campaña. Cada centro confirma su horario y qué recibe; aquí no publicamos direcciones.",
    whatCanBeDonated: "Qué se puede donar →",
    noCentersYet: "Todavía no se ha sumado ningún centro a esta campaña.",
    addYourCenter: "¿Tienes un centro de acopio? Súmalo",
    whatToDonateTitle: (country) => `¿Qué donar a ${country}?`,
    whatToDonateBody:
      "Lo que más ayuda es lo que la campaña marca como urgente. Antes de comprar, revisa sus prioridades y evita lo que marca como «no traer por ahora»: lo que sobra ocupa espacio en la carga que se necesita para otra cosa. Los centros de acopio solo aceptan producto sellado, con caducidad vigente y en una categoría del catálogo de ayuda humanitaria.",
    whatToDonateGuide: "Guía: qué se puede donar en un centro de acopio →",
    ctaAddCenter: "Sumar un centro de acopio",
    ctaHowItWorks: "¿Quieres saber cómo funciona para cualquier emergencia?",
    ctaMeet: "Conoce Araguaney →",
  },
  en: {
    eyebrow: "Humanitarian aid",
    crumbHome: "Home",
    crumbCampaigns: "Campaigns",
    allCampaigns: "← All campaigns",
    notFound: "Campaign not found",
    prioritiesTitle: "What's needed",
    prioritiesSubtitle:
      "What the campaign's coordinators flag today. No quantities: it changes as donations arrive.",
    levelTitles: {
      URGENT: "Urgently needed",
      ACCEPTED: "Also accepted",
      ENOUGH: "Please don't bring for now (there's enough)",
    },
    prioritiesEmpty:
      "This campaign's coordinators haven't published their priorities yet. In the meantime, the general guide explains what can be donated at a collection center.",
    whereTitle: "Where to take your donation",
    whereBody:
      "Collection centers taking part in this campaign. Each center confirms its hours and what it accepts; we don't publish addresses here.",
    whatCanBeDonated: "What can be donated →",
    noCentersYet: "No center has joined this campaign yet.",
    addYourCenter: "Run a collection center? Add it",
    whatToDonateTitle: (country) => `What to donate to ${country}?`,
    whatToDonateBody:
      "What helps most is what the campaign marks as urgent. Before buying, check its priorities and skip anything marked \"please don't bring for now\": surplus takes up cargo space needed for something else. Collection centers only accept sealed products, within their expiry date and in a category of the humanitarian aid catalog.",
    whatToDonateGuide: "Guide: what can be donated at a collection center →",
    ctaAddCenter: "Add a collection center",
    ctaHowItWorks: "Want to know how it works for any emergency?",
    ctaMeet: "Meet Araguaney →",
  },
  pt: {
    eyebrow: "Ajuda humanitária",
    crumbHome: "Início",
    crumbCampaigns: "Campanhas",
    allCampaigns: "← Todas as campanhas",
    notFound: "Campanha não encontrada",
    prioritiesTitle: "O que é necessário",
    prioritiesSubtitle:
      "O que a coordenação da campanha indica hoje. Sem quantidades: muda conforme as doações chegam.",
    levelTitles: {
      URGENT: "Necessário com urgência",
      ACCEPTED: "Também é recebido",
      ENOUGH: "Não trazer por enquanto (já há o suficiente)",
    },
    prioritiesEmpty:
      "A coordenação desta campanha ainda não publicou suas prioridades. Enquanto isso, o guia geral explica o que pode ser doado num centro de coleta.",
    whereTitle: "Onde levar sua doação",
    whereBody:
      "Centros de coleta que participam desta campanha. Cada centro confirma seu horário e o que recebe; aqui não publicamos endereços.",
    whatCanBeDonated: "O que pode ser doado →",
    noCentersYet: "Nenhum centro aderiu a esta campanha ainda.",
    addYourCenter: "Tem um centro de coleta? Cadastre-o",
    whatToDonateTitle: (country) => `O que doar? Destino: ${country}`,
    whatToDonateBody:
      "O que mais ajuda é o que a campanha marca como urgente. Antes de comprar, veja as prioridades e evite o que ela marca como «não trazer por enquanto»: o que sobra ocupa espaço na carga que é necessário para outra coisa. Os centros de coleta só aceitam produto lacrado, dentro da validade e numa categoria do catálogo de ajuda humanitária.",
    whatToDonateGuide: "Guia: o que pode ser doado num centro de coleta →",
    ctaAddCenter: "Cadastrar um centro de coleta",
    ctaHowItWorks: "Quer saber como funciona para qualquer emergência?",
    ctaMeet: "Conheça o Araguaney →",
  },
}

export const CATEGORY_EMOJI: Record<string, string> = {
  MEDICINE: "💊",
  MEDICAL_SUPPLY: "🩺",
  FOOD: "🥫",
  WATER: "💧",
  HYGIENE: "🧼",
  TOOL: "🔧",
  RESCUE_GEAR: "🦺",
  OTHER: "📦",
}
