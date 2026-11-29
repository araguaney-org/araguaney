import fs from "node:fs"
import path from "node:path"
import type { Locale } from "@/lib/routes"

type L10n = Record<Locale, string>

export interface ManualMeta {
  slug: string
  title: L10n
  blurb: L10n
}

export interface ManualGroup {
  group: L10n
  items: ManualMeta[]
}

// Registry of the in-app manuals. Each slug maps to the manual body at
// content/manuals/<slug>.html (es) and content/manuals/en/<slug>.html (en),
// styled by ./manual.css. Slugs stay in Spanish (same as the panel routes).
export const MANUAL_GROUPS: readonly ManualGroup[] = [
  {
    group: { es: "Primeros pasos", en: "Getting started", pt: "Primeiros passos" },
    items: [
      {
        slug: "overview",
        title: { es: "Cómo funciona Araguaney", en: "How Araguaney works", pt: "Como o Araguaney funciona" },
        blurb: {
          es: "El flujo completo, los conceptos, los estados y el mapa de módulos del panel.",
          en: "The full flow, the concepts, the statuses, and the map of the panel's modules.",
          pt: "O fluxo completo, os conceitos, os status e o mapa de módulos do painel.",
        },
      },
      {
        slug: "mi-rol",
        title: { es: "Qué te toca según tu rol", en: "What is yours to do", pt: "O que cabe a você segundo seu papel" },
        blurb: {
          es: "Tu día normal en orden, y qué no puedes hacer aunque veas el botón.",
          en: "Your normal day in order, and what you cannot do even when you can see the button.",
          pt: "Seu dia normal em ordem, e o que você não pode fazer mesmo vendo o botão.",
        },
      },
    ],
  },
  {
    group: { es: "Flujo principal", en: "Main flow", pt: "Fluxo principal" },
    items: [
      {
        slug: "recepcion",
        title: { es: "Recepción", en: "Intake", pt: "Recebimento" },
        blurb: {
          es: "Registrar una donación por ítem.",
          en: "Register a donation item by item.",
          pt: "Registrar uma doação item por item.",
        },
      },
      {
        slug: "cajas",
        title: { es: "Cajas", en: "Boxes", pt: "Caixas" },
        blurb: {
          es: "Sellar cajas e imprimir etiquetas QR.",
          en: "Seal boxes and print QR labels.",
          pt: "Lacrar caixas e imprimir etiquetas QR.",
        },
      },
      {
        slug: "documentos-de-transporte",
        title: { es: "Documentos de transporte", en: "Transport documents", pt: "Documentos de transporte" },
        blurb: {
          es: "Qué documentos genera Araguaney, qué datos pones tú y qué le toca a tu despachante.",
          en: "Which documents Araguaney generates, what you fill in, and what is your broker's job.",
          pt: "Quais documentos o Araguaney gera, quais dados você preenche e o que cabe ao seu despachante aduaneiro.",
        },
      },
      {
        slug: "paletizado",
        title: { es: "Paletizado", en: "Palletizing", pt: "Paletização" },
        blurb: {
          es: "Cómo armar una tarima que llegue entera: alturas, apilado, emplaye y fleje.",
          en: "How to build a pallet that arrives in one piece: heights, stacking, wrap and strapping.",
          pt: "Como montar um palete que chegue inteiro: alturas, empilhamento, filme stretch e fita de arquear.",
        },
      },
      {
        slug: "tarimas",
        title: { es: "Tarimas", en: "Pallets", pt: "Paletes" },
        blurb: {
          es: "Agrupar cajas selladas y cerrar tarimas.",
          en: "Group sealed boxes and close pallets.",
          pt: "Agrupar caixas lacradas e fechar paletes.",
        },
      },
      {
        slug: "envios",
        title: { es: "Envíos y manifiesto", en: "Shipments and manifest", pt: "Remessas e manifesto" },
        blurb: {
          es: "Consolidar tarimas y generar el manifiesto.",
          en: "Consolidate pallets and generate the manifest.",
          pt: "Consolidar paletes e gerar o manifesto.",
        },
      },
      {
        slug: "sin-conexion",
        title: { es: "Sin conexión", en: "Offline", pt: "Sem conexão" },
        blurb: {
          es: "Capturar en un sótano: qué se puede hacer sin señal, qué no, y el paso que más importa al salir.",
          en: "Capturing in a basement: what works without signal, what does not, and the step that matters most on the way out.",
          pt: "Registrar num subsolo: o que dá para fazer sem sinal, o que não dá, e o passo que mais importa ao sair.",
        },
      },
      {
        slug: "recepcion-en-destino",
        title: { es: "Recepción en destino", en: "Reception at destination", pt: "Recebimento no destino" },
        blurb: {
          es: "Hitos del viaje, registrar qué llegó, merma e incidencias.",
          en: "Journey milestones, recording what arrived, shrinkage and incidents.",
          pt: "Marcos da viagem, registrar o que chegou, perdas e ocorrências.",
        },
      },
    ],
  },
  {
    group: { es: "Criterio y riesgo", en: "Judgment and risk", pt: "Critério e risco" },
    items: [
      {
        slug: "banderas-rojas",
        title: { es: "Banderas rojas", en: "Red flags", pt: "Sinais de alerta" },
        blurb: {
          es: "Seis señales concretas en una donación, y qué hacer: registrar, escalar, rechazar.",
          en: "Six concrete signals in a donation, and what to do: record, escalate, refuse.",
          pt: "Seis sinais concretos numa doação, e o que fazer: registrar, escalar, recusar.",
        },
      },
    ],
  },
  {
    group: { es: "Módulos de apoyo", en: "Supporting modules", pt: "Módulos de apoio" },
    items: [
      {
        slug: "catalogo",
        title: { es: "Catálogo", en: "Catalog", pt: "Catálogo" },
        blurb: {
          es: "Los tipos de producto (SKU) y sus atributos.",
          en: "Product types (SKUs) and their attributes.",
          pt: "Os tipos de produto (SKU) e seus atributos.",
        },
      },
      {
        slug: "campanas",
        title: { es: "Campañas", en: "Campaigns", pt: "Campanhas" },
        blurb: {
          es: "Organizar donaciones por causa, con página pública.",
          en: "Organize donations by cause, with a public page.",
          pt: "Organizar doações por causa, com página pública.",
        },
      },
      {
        slug: "centros",
        title: { es: "Centros", en: "Centers", pt: "Centros" },
        blurb: {
          es: "Alta y administración de centros de acopio.",
          en: "Create and manage collection centers.",
          pt: "Cadastro e administração de centros de coleta.",
        },
      },
      {
        slug: "transferencias",
        title: { es: "Transferencias", en: "Transfers", pt: "Transferências" },
        blurb: {
          es: "Mover cajas selladas entre centros.",
          en: "Move sealed boxes between centers.",
          pt: "Mover caixas lacradas entre centros.",
        },
      },
      {
        slug: "escanear",
        title: { es: "Escanear", en: "Scan", pt: "Escanear" },
        blurb: {
          es: "Leer un QR para ver la ficha de una caja o tarima.",
          en: "Scan a QR to view a box or pallet's details.",
          pt: "Ler um QR para ver a ficha de uma caixa ou palete.",
        },
      },
      {
        slug: "nacional",
        title: { es: "Panel Nacional", en: "National Dashboard", pt: "Painel Nacional" },
        blurb: {
          es: "El stock agregado de todos los centros.",
          en: "The aggregated stock across all centers.",
          pt: "O estoque agregado de todos os centros.",
        },
      },
      {
        slug: "solicitudes",
        title: { es: "Solicitudes", en: "Requests", pt: "Solicitações" },
        blurb: {
          es: "Pedir y resolver, con hilo de mensajes.",
          en: "Request and resolve, with a message thread.",
          pt: "Pedir e resolver, com conversa de mensagens.",
        },
      },
      {
        slug: "usuarios",
        title: { es: "Usuarios", en: "Users", pt: "Usuários" },
        blurb: {
          es: "Crear cuentas, roles y reseteo de contraseña.",
          en: "Create accounts, roles, and password reset.",
          pt: "Criar contas, papéis e redefinição de senha.",
        },
      },
      {
        slug: "invitaciones",
        title: { es: "Enlaces de invitación", en: "Invitation links", pt: "Links de convite" },
        blurb: {
          es: "Sumar voluntariado con un enlace o un QR.",
          en: "Add volunteers with a link or a QR code.",
          pt: "Somar voluntariado com um link ou um QR.",
        },
      },
      {
        slug: "solicitudes-de-centro",
        title: { es: "Solicitudes de centro", en: "Center applications", pt: "Solicitações de centro" },
        blurb: {
          es: "Revisar y aprobar centros que se registran solos.",
          en: "Review and approve centers that register themselves.",
          pt: "Analisar e aprovar centros que se cadastram sozinhos.",
        },
      },
      {
        slug: "auditoria",
        title: { es: "Auditoría", en: "Audit", pt: "Auditoria" },
        blurb: {
          es: "La bitácora de acciones sensibles.",
          en: "The log of sensitive actions.",
          pt: "O registro de ações sensíveis.",
        },
      },
      {
        slug: "reportes",
        title: { es: "Reportes", en: "Reports", pt: "Relatórios" },
        blurb: {
          es: "Resumen por campaña de cuánto se ha reunido.",
          en: "Per-campaign summary of how much has been gathered.",
          pt: "Resumo por campanha de quanto foi reunido.",
        },
      },
    ],
  },
]

const BY_SLUG = new Map<string, ManualMeta>(
  MANUAL_GROUPS.flatMap((g) => g.items.map((i) => [i.slug, i] as const)),
)

export const ALL_SLUGS: readonly string[] = [...BY_SLUG.keys()]

export function getManual(slug: string): ManualMeta | undefined {
  return BY_SLUG.get(slug)
}

// Localized views for the pages ─────────────────────────────────────────────
export interface LocalizedManual {
  slug: string
  title: string
  blurb: string
}

export interface LocalizedGroup {
  group: string
  items: LocalizedManual[]
}

export function localizedGroups(locale: Locale): LocalizedGroup[] {
  return MANUAL_GROUPS.map((g) => ({
    group: g.group[locale],
    items: g.items.map((i) => ({ slug: i.slug, title: i.title[locale], blurb: i.blurb[locale] })),
  }))
}

export function localizedManual(slug: string, locale: Locale): LocalizedManual | undefined {
  const m = getManual(slug)
  return m ? { slug: m.slug, title: m.title[locale], blurb: m.blurb[locale] } : undefined
}

// Read the manual body. es → the flat file; en/pt → content/manuals/<locale>/<slug>.html.
export function readManualHtml(slug: string, locale: Locale): string {
  const base = path.join(process.cwd(), "content", "manuals")
  const file = locale === "es" ? path.join(base, `${slug}.html`) : path.join(base, locale, `${slug}.html`)
  return fs.readFileSync(file, "utf-8")
}
