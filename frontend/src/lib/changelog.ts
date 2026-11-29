import type { SiteLocale } from "@/lib/routes"

// Curated public changelog for /novedades. Append a new entry (at the top —
// newest first) whenever a user-facing feature or notable improvement ships.
// This freshness cadence is what keeps the page valuable (Fase 17 task 16).
// Dates are ISO yyyy-mm-dd; formatting is reused from content-dates.ts.

export interface ChangelogText {
  title: string
  body: string
}

export type ChangelogTag = "new" | "improvement" | "fix"

export interface ChangelogEntry {
  date: string
  tag: ChangelogTag
  es: ChangelogText
  en: ChangelogText
  pt: ChangelogText
}

export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    date: "2026-07-27",
    tag: "new",
    es: {
      title: "Araguaney es código abierto",
      body: "El código de la plataforma es público bajo licencia AGPL-3.0. Cualquiera puede auditar que el inventario de cada centro está aislado y cómo se tratan los datos personales, o levantar su propia instancia.",
    },
    en: {
      title: "Araguaney is open source",
      body: "The platform's code is public under the AGPL-3.0 license. Anyone can audit that each center's inventory is isolated and how personal data is handled, or run their own instance.",
    },
    pt: {
      title: "O Araguaney é código aberto",
      body: "O código da plataforma é público sob a licença AGPL-3.0. Qualquer pessoa pode auditar que o estoque de cada centro está isolado e como os dados pessoais são tratados, ou subir sua própria instância.",
    },
  },
  {
    date: "2026-07-26",
    tag: "improvement",
    es: {
      title: "Quién está detrás de Araguaney",
      body: "La página Nosotros ahora dice quién construye y responde por la plataforma, con su perfil público, y deja explícito el compromiso: Araguaney es gratuito y va a seguir siéndolo.",
    },
    en: {
      title: "Who's behind Araguaney",
      body: "The About page now says who builds and answers for the platform, with a public profile, and makes the commitment explicit: Araguaney is free and will stay free.",
    },
    pt: {
      title: "Quem está por trás do Araguaney",
      body: "A página Sobre agora diz quem constrói e responde pela plataforma, com seu perfil público, e deixa explícito o compromisso: o Araguaney é gratuito e vai continuar sendo.",
    },
  },
  {
    date: "2026-07-24",
    tag: "new",
    es: {
      title: "Panel de entregas de correo",
      body: "Los administradores ahora ven los correos que rebotan o fallan, con la posibilidad de reenviarlos. Menos invitaciones y avisos perdidos en el camino.",
    },
    en: {
      title: "Email deliverability panel",
      body: "Admins can now see emails that bounce or fail, with the option to resend them. Fewer invitations and notices lost along the way.",
    },
    pt: {
      title: "Painel de entregas de e-mail",
      body: "Os administradores agora veem os e-mails que voltam ou falham, com a opção de reenviá-los. Menos convites e avisos perdidos no caminho.",
    },
  },
  {
    date: "2026-07-20",
    tag: "new",
    es: {
      title: "Auto-registro de centros con aprobación",
      body: "Un centro puede solicitar sumarse desde la web; el equipo revisa la solicitud y, al aprobarla, le da acceso como coordinador. Sumar centros ya no depende de crearlos a mano.",
    },
    en: {
      title: "Center self-registration with approval",
      body: "A center can request to join from the web; the team reviews the request and, on approval, grants coordinator access. Adding centers no longer depends on creating them by hand.",
    },
    pt: {
      title: "Autocadastro de centros com aprovação",
      body: "Um centro pode pedir para entrar pela web; a equipe analisa o pedido e, ao aprová-lo, dá acesso de coordenação. Incluir centros já não depende de criá-los à mão.",
    },
  },
  {
    date: "2026-07-15",
    tag: "new",
    es: {
      title: "Reportes de campaña",
      body: "Resúmenes por campaña de lo recibido, empacado y enviado, exportables para compartir con aliados y donantes institucionales.",
    },
    en: {
      title: "Campaign reports",
      body: "Per-campaign summaries of what was received, packed and shipped, exportable to share with partners and institutional donors.",
    },
    pt: {
      title: "Relatórios de campanha",
      body: "Resumos por campanha do que foi recebido, embalado e enviado, exportáveis para compartilhar com parceiros e doadores institucionais.",
    },
  },
  {
    date: "2026-07-14",
    tag: "new",
    es: {
      title: "Mensajería entre usuarios",
      body: "Coordinadores y voluntarios pueden comunicarse dentro de la plataforma, con avisos por correo, para coordinar sin salir a otras apps.",
    },
    en: {
      title: "Messaging between users",
      body: "Coordinators and volunteers can communicate inside the platform, with email notices, to coordinate without leaving for other apps.",
    },
    pt: {
      title: "Mensagens entre usuários",
      body: "Coordenadores e voluntários podem se comunicar dentro da plataforma, com avisos por e-mail, para se coordenar sem sair para outros apps.",
    },
  },
  {
    date: "2026-07-12",
    tag: "new",
    es: {
      title: "Transferencias entre centros",
      body: "Un centro puede transferir inventario a otro; al confirmarse la recepción, el stock de ambos se actualiza automáticamente. Menos duplicación, mejor reparto.",
    },
    en: {
      title: "Transfers between centers",
      body: "A center can transfer inventory to another; once receipt is confirmed, both centers' stock updates automatically. Less duplication, better distribution.",
    },
    pt: {
      title: "Transferências entre centros",
      body: "Um centro pode transferir estoque para outro; quando o recebimento é confirmado, o estoque dos dois é atualizado automaticamente. Menos duplicação, melhor distribuição.",
    },
  },
  {
    date: "2026-07-06",
    tag: "new",
    es: {
      title: "Etiquetas QR y manifiesto exportable",
      body: "Cada caja homogénea se sella con un QR y su etiqueta, y cada envío genera un manifiesto / packing list exportable listo para aduana, sin recaptura manual.",
    },
    en: {
      title: "QR labels and exportable manifest",
      body: "Every homogeneous box is sealed with a QR code and its label, and each shipment produces an exportable manifest / packing list ready for customs, with no manual re-entry.",
    },
    pt: {
      title: "Etiquetas QR e manifesto exportável",
      body: "Cada caixa homogênea é lacrada com um QR e sua etiqueta, e cada envio gera um manifesto / packing list exportável pronto para a alfândega, sem redigitação manual.",
    },
  },
  {
    date: "2026-07-05",
    tag: "new",
    es: {
      title: "Panel nacional agregado",
      body: "Un panel que suma en tiempo real el stock de todos los centros conectados: qué hay, cuánto y dónde. La base para coordinar a nivel nacional.",
    },
    en: {
      title: "Aggregated national dashboard",
      body: "A dashboard that adds up, in real time, the stock of every connected center: what there is, how much, and where. The basis for coordinating nationally.",
    },
    pt: {
      title: "Painel nacional agregado",
      body: "Um painel que soma em tempo real o estoque de todos os centros conectados: o que há, quanto e onde. A base para coordenar em nível nacional.",
    },
  },
]

export function tagLabel(tag: ChangelogTag, locale: SiteLocale): string {
  const labels: Record<ChangelogTag, Record<SiteLocale, string>> = {
    new: { es: "Nuevo", en: "New", pt: "Novo" },
    improvement: { es: "Mejora", en: "Improvement", pt: "Melhoria" },
    fix: { es: "Corrección", en: "Fix", pt: "Correção" },
  }
  return labels[tag][locale]
}
