import type { Locale, RouteKey } from "@/lib/routes"
import type { Faq } from "@/lib/structured-data"

/* Una guía escrita como datos, no como página.
 *
 * Las siete primeras guías son una página cada una, con su texto en el mismo
 * archivo. Funciona, pero cada guía nueva copiaba cuatrocientas líneas de
 * maquetación para cambiar solo el texto, y un tercer idioma multiplicaba el
 * problema. Desde la Fase 33 una guía es un objeto por idioma y una sola
 * plantilla la pinta (`GuideArticle`); la ruta dinámica `guias/[slug]` la
 * encuentra por su clave.
 *
 * Los bloques son pocos a propósito: párrafo, lista, tarjetas, aviso y tabla.
 * Lo que no cabe en ellos casi siempre es una guía que intenta ser una página
 * de producto. */

export interface GuideCard {
  icon: string
  title: string
  desc: string
}

export type GuideBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: readonly string[]; ordered?: boolean }
  | { kind: "checklist"; items: readonly string[] }
  | { kind: "cards"; items: readonly GuideCard[] }
  | { kind: "callout"; tone: "info" | "warn"; title?: string; text: string }
  | { kind: "table"; head: readonly string[]; rows: readonly (readonly string[])[] }

export interface GuideSection {
  h2: string
  blocks: readonly GuideBlock[]
}

export interface GuideSource {
  label: string
  url: string
}

export interface GuideDoc {
  /** Título de la página, del `<title>` y del H1. Lleva la palabra clave. */
  title: string
  /** Meta descripción: 140 a 160 caracteres, sin comillas. */
  description: string
  /** Etiqueta corta para el pie de página y las tarjetas relacionadas. */
  shortTitle: string
  /** Texto de la tarjeta en el índice de guías. */
  cardDesc: string
  /** Primer párrafo: responde la pregunta en dos o tres frases. */
  intro: string
  sections: readonly GuideSection[]
  faq: readonly Faq[]
  /** Fuentes externas que respaldan las cifras de la guía. */
  sources?: readonly GuideSource[]
}

/** Quién busca la guía. Agrupa el índice: no es un control de acceso. */
export type GuideAudience = "donors" | "centers"

/** Destinos posibles de los botones al final de una guía. Cada uno trae su
 * texto en los tres idiomas desde `GuideArticle`, así ninguna guía inventa el
 * suyo y el botón dice lo mismo en todo el sitio. */
export type GuideCtaTarget = "necesidades" | "registrar-centro" | "donar" | "centro-de-acopio"

export interface GuideCta {
  primary: GuideCtaTarget
  secondary?: GuideCtaTarget
}

export interface GuideDefinition {
  key: RouteKey
  audience: GuideAudience
  content: Record<Locale, GuideDoc>
  cta: GuideCta
  /** Otras guías que se enlazan al final, en este orden. */
  related: readonly RouteKey[]
}
