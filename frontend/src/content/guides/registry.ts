import type { Locale, RouteKey } from "@/lib/routes"
import type { GuideAudience, GuideDefinition } from "./types"
import { comoAyudarDespuesDeUnDesastre } from "./como-ayudar-despues-de-un-desastre"
import { comoDonarMedicamentos } from "./como-donar-medicamentos"
import { controlDeDonacionesEnExcel } from "./control-de-donaciones-en-excel"
import { despensaParaDamnificados } from "./despensa-para-damnificados"
import { kitDeHigieneParaDamnificados } from "./kit-de-higiene-para-damnificados"
import { queDonarAVenezuela } from "./que-donar-a-venezuela"
import { queDonarEnDesastresNaturales } from "./que-donar-en-desastres-naturales"
import { queDonarEnUnaInundacion } from "./que-donar-en-una-inundacion"
import { queEsUnCentroDeAcopio } from "./que-es-un-centro-de-acopio"
import { queLlevarAUnCentroDeAcopio } from "./que-llevar-a-un-centro-de-acopio"
import { queNecesitanLosDamnificados } from "./que-necesitan-los-damnificados"
import { requisitosParaAbrirUnCentroDeAcopio } from "./requisitos-para-abrir-un-centro-de-acopio"
import { voluntarioEnUnCentroDeAcopio } from "./voluntario-en-un-centro-de-acopio"

/* El catálogo de guías: de aquí salen el índice, el pie de página, el sitemap y
 * la ruta dinámica. Una guía que no está aquí no existe para ninguno de ellos,
 * y eso es a propósito: antes cada lista se mantenía a mano y el sitemap ya
 * había olvidado una guía una vez. */

/** Las guías escritas como datos (Fase 33). */
export const GUIDE_DEFINITIONS: readonly GuideDefinition[] = [
  queEsUnCentroDeAcopio,
  queNecesitanLosDamnificados,
  despensaParaDamnificados,
  comoDonarMedicamentos,
  queDonarAVenezuela,
  kitDeHigieneParaDamnificados,
  queDonarEnUnaInundacion,
  queDonarEnDesastresNaturales,
  queLlevarAUnCentroDeAcopio,
  comoAyudarDespuesDeUnDesastre,
  voluntarioEnUnCentroDeAcopio,
  requisitosParaAbrirUnCentroDeAcopio,
  controlDeDonacionesEnExcel,
]

export interface GuideListing {
  key: RouteKey
  audience: GuideAudience
  title: Record<Locale, string>
  shortTitle: Record<Locale, string>
  desc: Record<Locale, string>
}

/* Las siete primeras guías son páginas propias; su ficha para el índice vive
 * aquí. Los títulos en español e inglés son los que ya publicaba el índice. */
const PAGE_GUIDES: readonly GuideListing[] = [
  {
    key: "guias/que-se-puede-donar",
    audience: "donors",
    title: { es: "Qué se puede donar", en: "What can be donated", pt: "O que pode ser doado" },
    shortTitle: { es: "Qué se puede donar", en: "What can be donated", pt: "O que pode ser doado" },
    desc: {
      es: "Categorías aceptadas, reglas de la OMS para medicamentos y alimentos, y qué donaciones se rechazan y por qué.",
      en: "Accepted categories, WHO rules for medicine and food, and which donations are rejected and why.",
      pt: "Categorias aceitas, regras da OMS para medicamentos e alimentos, e quais doações são recusadas e por quê.",
    },
  },
  {
    key: "guias/como-organizar-un-centro-de-acopio",
    audience: "centers",
    title: {
      es: "Cómo hacer y organizar un centro de acopio",
      en: "How to run a donation drive and organize a collection center",
      pt: "Como organizar um centro de coleta de doações",
    },
    shortTitle: {
      es: "Cómo organizar un centro de acopio",
      en: "How to organize a collection center",
      pt: "Como organizar um centro de coleta",
    },
    desc: {
      es: "Roles, registro de donaciones por ítem, cajas homogéneas, manifiesto y reglas de rechazo: todo lo esencial para arrancar bien desde el primer día.",
      en: "Roles, item-level donation intake, homogeneous boxes, manifest and rejection rules: the essentials to start off right from day one.",
      pt: "Funções, registro de doações por item, caixas homogêneas, manifesto e regras de recusa: o essencial para começar bem desde o primeiro dia.",
    },
  },
  {
    key: "guias/como-preparar-carga-humanitaria-para-aduana",
    audience: "centers",
    title: {
      es: "Packing list y manifiesto de carga para aduana",
      en: "Packing list and cargo manifest for customs",
      pt: "Packing list e manifesto de carga para a alfândega",
    },
    shortTitle: {
      es: "Carga humanitaria para aduana",
      en: "Humanitarian cargo for customs",
      pt: "Carga humanitária para a alfândega",
    },
    desc: {
      es: "Qué exige el régimen de envío humanitario, qué debe incluir un manifiesto/packing list y los errores más comunes que atoran un envío.",
      en: "What the humanitarian shipping regime requires, what a manifest/packing list must include, and the most common mistakes that stall a shipment.",
      pt: "O que o regime de envio humanitário exige, o que um manifesto/packing list deve incluir e os erros mais comuns que travam um envio.",
    },
  },
  {
    key: "guias/como-registrar-voluntarios-en-un-centro-de-acopio",
    audience: "centers",
    title: {
      es: "Cómo registrar y organizar voluntarios",
      en: "How to register and organize volunteers",
      pt: "Como cadastrar e organizar voluntários",
    },
    shortTitle: {
      es: "Cómo registrar voluntarios",
      en: "How to register volunteers",
      pt: "Como cadastrar voluntários",
    },
    desc: {
      es: "Cómo estructurar los roles del equipo (quién recibe, quién empaca y quién coordina) para no perder trazabilidad desde el primer día.",
      en: "How to structure the team's roles (who receives, who packs and who coordinates) so you don't lose traceability from day one.",
      pt: "Como estruturar as funções da equipe (quem recebe, quem embala e quem coordena) para não perder a rastreabilidade desde o primeiro dia.",
    },
  },
  {
    key: "guias/software-gratis-para-gestionar-donaciones-ong",
    audience: "centers",
    title: {
      es: "Software gratis para gestionar donaciones",
      en: "Free software to manage donations",
      pt: "Software gratuito para gerenciar doações",
    },
    shortTitle: {
      es: "Software gratis para donaciones",
      en: "Free donation software",
      pt: "Software gratuito para doações",
    },
    desc: {
      es: "Qué buscar en un software gratuito para gestionar donaciones en especie: registro por ítem, trazabilidad, manifiesto y agregación entre centros.",
      en: "What to look for in free software to manage in-kind donations: item-level intake, traceability, manifest and cross-center aggregation.",
      pt: "O que procurar em um software gratuito para gerenciar doações em espécie: registro por item, rastreabilidade, manifesto e agregação entre centros.",
    },
  },
  {
    key: "guias/sistema-de-inventario-para-damnificados",
    audience: "centers",
    title: {
      es: "Sistema de inventario para damnificados",
      en: "Inventory system for disaster relief",
      pt: "Sistema de estoque para ajuda a desabrigados",
    },
    shortTitle: {
      es: "Inventario para damnificados",
      en: "Disaster relief inventory",
      pt: "Estoque para desabrigados",
    },
    desc: {
      es: "Cómo montar un inventario de ayuda que sí sirva en una emergencia: registro por ítem, control de caducidad y visibilidad de qué falta.",
      en: "How to set up a relief inventory that actually works in an emergency: item-level intake, expiry control and visibility of what's missing.",
      pt: "Como montar um estoque de ajuda que funcione de verdade em uma emergência: registro por item, controle de validade e visibilidade do que falta.",
    },
  },
  {
    key: "guias/inventario-de-donaciones-con-codigo-qr",
    audience: "centers",
    title: {
      es: "Inventario de donaciones con código QR",
      en: "QR code inventory for donations",
      pt: "Estoque de doações com QR code",
    },
    shortTitle: {
      es: "Inventario con código QR",
      en: "QR code inventory",
      pt: "Estoque com QR code",
    },
    desc: {
      es: "Un código único por caja, la etiqueta que debe llevar y cómo escanearla: qué guarda de verdad un QR y cuándo alcanza una hoja de cálculo.",
      en: "A unique code per box, what the label must carry and how to scan it: what a QR really stores and when a spreadsheet is enough.",
      pt: "Um código único por caixa, o que a etiqueta deve trazer e como escaneá-la: o que um QR guarda de verdade e quando uma planilha basta.",
    },
  },
]

function listingOf(guide: GuideDefinition): GuideListing {
  const pick = (field: "title" | "shortTitle" | "cardDesc"): Record<Locale, string> => ({
    es: guide.content.es[field],
    en: guide.content.en[field],
    pt: guide.content.pt[field],
  })
  return {
    key: guide.key,
    audience: guide.audience,
    title: pick("title"),
    shortTitle: pick("shortTitle"),
    desc: pick("cardDesc"),
  }
}

/** Todas las guías, en el orden del índice dentro de cada público. */
export const ALL_GUIDES: readonly GuideListing[] = [
  ...GUIDE_DEFINITIONS.map(listingOf),
  ...PAGE_GUIDES,
].sort((a, b) => (a.audience === b.audience ? 0 : a.audience === "donors" ? -1 : 1))

/* Las que van en el pie de página. Son pocas a propósito: el pie aparece en
 * todo el sitio, y una lista larga ahí deja de leerse. Se eligieron las que
 * responden las búsquedas con más demanda; el resto queda a un clic, en el
 * índice. */
export const FOOTER_GUIDE_KEYS: readonly RouteKey[] = [
  "guias/que-se-puede-donar",
  "guias/que-necesitan-los-damnificados",
  "guias/como-donar-medicamentos",
  "guias/despensa-para-damnificados",
  "guias/que-es-un-centro-de-acopio",
  "guias/requisitos-para-abrir-un-centro-de-acopio",
]

/** Busca una guía escrita como datos por su slug en español (el último tramo). */
export function guideBySlug(slug: string): GuideDefinition | undefined {
  return GUIDE_DEFINITIONS.find((g) => g.key === `guias/${slug}`)
}

export function guideListing(key: RouteKey): GuideListing | undefined {
  return ALL_GUIDES.find((g) => g.key === key)
}
