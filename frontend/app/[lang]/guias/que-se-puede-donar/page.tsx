import Link from "next/link"
import type { Metadata } from "next"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import { getDictionary } from "@/lib/i18n"
import { ogImageUrl, alternates } from "@/lib/seo"
import { CONTENT_DATES, formatContentDate, updatedLabel, authorByline } from "@/lib/content-dates"
import { type Locale, localizedPath } from "@/lib/routes"
import { JsonLd } from "@/components/JsonLd"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { FaqSection } from "@/components/FaqSection"
import { articleSchema, breadcrumbSchema, faqSchema, type Faq } from "@/lib/structured-data"

const KEY = "guias/que-se-puede-donar"

interface Categoria {
  icon: string
  title: string
  desc: string
}
interface Content {
  metaTitle: string
  ogTitle: string
  description: string
  ogEyebrow: string
  eyebrow: string
  h1: string
  intro: string
  categoriesH2: string
  categorias: Categoria[]
  medsH2: string
  medsP: string
  foodH2: string
  foodP: string
  noDonarH2: string
  noDonar: string[]
  emergencyH2: string
  emergencyP: string
  emergency: Categoria[]
  faqTitle: string
  faq: Faq[]
  ctaLead: string
  ctaInventory: string
  ctaGuide: string
  crumbHome: string
  crumbGuias: string
}

const CONTENT: Record<Locale, Content> = {
  es: {
    metaTitle: "Qué se puede donar en un centro de acopio",
    ogTitle: "Qué se puede donar en un centro de acopio — Araguaney",
    description:
      "Víveres, medicamentos y demás categorías aceptadas en un centro de acopio, qué donar después de un terremoto, una inundación o un huracán, y qué se rechaza y por qué.",
    ogEyebrow: "Guía",
    eyebrow: "Guía",
    h1: "Qué se puede donar en un centro de acopio",
    intro:
      "No toda donación con buena intención es útil o segura para canalizar hacia una emergencia, ni siquiera los víveres. Estas son las categorías que un centro de acopio bien organizado acepta, y las reglas detrás de cada una.",
    categoriesH2: "Categorías aceptadas",
    categorias: [
      { icon: "💊", title: "Medicamentos", desc: "Con INN, lote y caducidad. Mínimo 365 días de vida útil restante. Sin sustancias controladas." },
      { icon: "🩺", title: "Insumos médicos", desc: "Material de curación, guantes, mascarillas, jeringas, clasificados por el catálogo IFRC/ICRC." },
      { icon: "🥫", title: "Alimentos", desc: "No perecederos, mínimo 180 días de vida útil restante (configurable según el producto)." },
      { icon: "💧", title: "Agua", desc: "Embotellada o en garrafón, sellada de fábrica." },
      { icon: "🧼", title: "Higiene", desc: "Jabón, pasta dental, toallas sanitarias, pañales, sin abrir." },
      { icon: "🔧", title: "Herramientas", desc: "Palas, machetes, cascos: equipo para remoción de escombros y reconstrucción." },
      { icon: "🦺", title: "Equipo de rescate", desc: "Chalecos, linternas, cuerdas, según el catálogo IOM de artículos de emergencia." },
    ],
    medsH2: "Reglas de la OMS para medicamentos",
    medsP:
      "Siguiendo las WHO Guidelines for Medicine Donations, un medicamento solo se acepta si tiene al menos 365 días de vida útil restante a la fecha de recepción, y si se puede registrar con denominación INN, forma farmacéutica, concentración, lote y caducidad. Las sustancias controladas quedan bloqueadas: no se aceptan bajo ninguna circunstancia.",
    foodH2: "Reglas para alimentos",
    foodP:
      "Los alimentos donados deben tener al menos 180 días de vida útil restante (este umbral es configurable por tipo de producto). Deben ser no perecederos y venir en su empaque original y sellado.",
    noDonarH2: "Qué NO se puede donar",
    noDonar: [
      "Medicamentos con menos de 365 días de vida útil restante, o sin lote/caducidad legible.",
      "Sustancias controladas (bloqueadas automáticamente en el registro).",
      "Alimentos perecederos o sin fecha de caducidad verificable.",
      "Ropa usada o artículos que no correspondan a una categoría del catálogo de ayuda humanitaria.",
    ],
    emergencyH2: "Qué donar después de un terremoto, una inundación o un huracán",
    emergencyP:
      "Las necesidades cambian con el tipo de emergencia y con los días que pasan desde el evento. Esta es una lista general de donaciones para damnificados; lo que de verdad falta en cada momento lo dice el inventario de los centros, no una lista fija.",
    emergency: [
      { icon: "🏚️", title: "Terremoto o sismo", desc: "Primeros días: agua, víveres listos para comer, insumos de curación y linternas. Después: herramientas, cascos y guantes para la remoción de escombros." },
      { icon: "🌊", title: "Inundación", desc: "Agua potable embotellada antes que nada, porque la de la red suele contaminarse. Higiene, cloro, pañales y alimentos que no necesiten cocinarse." },
      { icon: "🌀", title: "Huracán, tifón o tormenta", desc: "Agua, víveres no perecederos, higiene y equipo para despejar y reparar: palas, lonas y cuerdas. Linternas, porque la luz tarda en volver." },
    ],
    faqTitle: "Preguntas frecuentes",
    faq: [
      { q: "¿Qué donar después de un terremoto?", a: "En los primeros días, agua embotellada, víveres no perecederos listos para comer, artículos de higiene e insumos de curación. Cuando empieza la remoción de escombros, herramientas, cascos y guantes. Antes de comprar, revisa qué falta en el inventario de los centros: lo que sobra se queda en una bodega." },
      { q: "¿Qué víveres se donan a personas damnificadas?", a: "Alimentos no perecederos en su empaque original, con al menos 180 días de vida útil restante: enlatados con abre fácil, arroz, frijol, pasta, avena y leche en polvo o de larga vida. Evita lo que se echa a perder o necesita refrigeración." },
      { q: "¿Se puede donar ropa usada?", a: "Por lo general no. Clasificarla, lavarla y transportarla cuesta más de lo que aporta, y ocupa espacio de carga que se necesita para agua, víveres y medicamentos." },
      { q: "¿Se pueden donar medicamentos?", a: "Sí, si tienen al menos 365 días de vida útil restante, lote y caducidad legibles y no son sustancias controladas, como piden las guías de la OMS para donación de medicamentos." },
    ],
    ctaLead: "Mira qué se necesita ahora mismo",
    ctaInventory: "Ver inventario disponible",
    ctaGuide: "Cómo organizar un centro de acopio",
    crumbHome: "Inicio",
    crumbGuias: "Guías",
  },
  en: {
    metaTitle: "What can be donated at a collection center",
    ogTitle: "What can be donated at a collection center — Araguaney",
    description:
      "Relief supplies, medicine and the other categories accepted at a collection center, what to donate after an earthquake, a flood or a hurricane, and what is rejected and why.",
    ogEyebrow: "Guide",
    eyebrow: "Guide",
    h1: "What can be donated at a collection center",
    intro:
      "Not every well-intentioned donation is useful or safe to channel toward an emergency. These are the categories a well-organized collection center accepts, and the rules behind each one.",
    categoriesH2: "Accepted categories",
    categorias: [
      { icon: "💊", title: "Medicine", desc: "With INN name, batch and expiry. At least 365 days of remaining shelf life. No controlled substances." },
      { icon: "🩺", title: "Medical supplies", desc: "Wound care, gloves, masks, syringes, classified by the IFRC/ICRC catalogue." },
      { icon: "🥫", title: "Food", desc: "Non-perishable, at least 180 days of remaining shelf life (configurable per product)." },
      { icon: "💧", title: "Water", desc: "Bottled or in jugs, factory-sealed." },
      { icon: "🧼", title: "Hygiene", desc: "Soap, toothpaste, sanitary pads, diapers, unopened." },
      { icon: "🔧", title: "Tools", desc: "Shovels, machetes, helmets: gear for debris removal and reconstruction." },
      { icon: "🦺", title: "Rescue gear", desc: "Vests, flashlights, ropes, per the IOM emergency relief items catalogue." },
    ],
    medsH2: "WHO rules for medicines",
    medsP:
      "Following the WHO Guidelines for Medicine Donations, a medicine is only accepted if it has at least 365 days of remaining shelf life at the date of receipt, and if it can be registered with an INN name, pharmaceutical form, strength, batch and expiry. Controlled substances are blocked: they are not accepted under any circumstances.",
    foodH2: "Rules for food",
    foodP:
      "Donated food must have at least 180 days of remaining shelf life (this threshold is configurable per product type). It must be non-perishable and come in its original, sealed packaging.",
    noDonarH2: "What cannot be donated",
    noDonar: [
      "Medicines with less than 365 days of remaining shelf life, or without a legible batch/expiry.",
      "Controlled substances (automatically blocked at intake).",
      "Perishable food or food without a verifiable expiry date.",
      "Used clothing or items that don't match a category in the humanitarian aid catalogue.",
    ],
    emergencyH2: "What to donate after an earthquake, a flood or a hurricane",
    emergencyP:
      "Needs change with the type of emergency and with the days since the event. This is a general guide; what is actually missing at any moment is shown by the centers' inventory, not by a fixed list.",
    emergency: [
      { icon: "🏚️", title: "Earthquake", desc: "First days: water, ready-to-eat food, wound care supplies and flashlights. Later: tools, helmets and gloves for debris removal." },
      { icon: "🌊", title: "Flood", desc: "Bottled drinking water first, since tap water is often contaminated. Hygiene items, bleach, diapers and food that needs no cooking." },
      { icon: "🌀", title: "Hurricane, typhoon or storm", desc: "Relief goods come first: water, non-perishable food, hygiene items and gear to clear and repair: shovels, tarps and ropes. Flashlights, because power takes time to return." },
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "What should I donate after an earthquake?", a: "In the first days, bottled water, non-perishable ready-to-eat food, hygiene items and wound care supplies. Once debris removal starts, tools, helmets and gloves. Before buying, check what the centers' inventory is missing: surplus ends up sitting in a warehouse." },
      { q: "Which relief goods are needed after a hurricane or typhoon?", a: "Drinking water, non-perishable food, hygiene kits, flashlights, tarps and tools to clear debris. The exact list depends on the area, so the centers' real-time inventory is a better guide than a generic list." },
      { q: "Can I donate used clothing?", a: "Usually not. Sorting, washing and transporting it costs more than it contributes, and it takes cargo space needed for water, food and medicine." },
      { q: "Can medicine be donated?", a: "Yes, if it has at least 365 days of remaining shelf life, a legible batch and expiry, and is not a controlled substance, as the WHO guidelines for medicine donations require." },
    ],
    ctaLead: "See what's needed right now",
    ctaInventory: "View available inventory",
    ctaGuide: "How to organize a collection center",
    crumbHome: "Home",
    crumbGuias: "Guides",
  },
  pt: {
    metaTitle: "O que pode ser doado em um centro de coleta",
    ogTitle: "O que pode ser doado em um centro de coleta — Araguaney",
    description:
      "Mantimentos, medicamentos e as demais categorias aceitas em um centro de coleta, o que doar depois de um terremoto, uma enchente ou um furacão, e o que é recusado e por quê.",
    ogEyebrow: "Guia",
    eyebrow: "Guia",
    h1: "O que pode ser doado em um centro de coleta",
    intro:
      "Nem toda doação bem-intencionada é útil ou segura para ser encaminhada a uma emergência, nem mesmo os mantimentos. Estas são as categorias que um centro de coleta bem organizado aceita, e as regras por trás de cada uma.",
    categoriesH2: "Categorias aceitas",
    categorias: [
      { icon: "💊", title: "Medicamentos", desc: "Com DCI (INN), lote e validade. Mínimo de 365 dias de validade restante. Sem substâncias controladas." },
      { icon: "🩺", title: "Insumos médicos", desc: "Material de curativo, luvas, máscaras, seringas, classificados pelo catálogo da IFRC/CICV." },
      { icon: "🥫", title: "Alimentos", desc: "Não perecíveis, com mínimo de 180 dias de validade restante (configurável conforme o produto)." },
      { icon: "💧", title: "Água", desc: "Engarrafada ou em galão, lacrada de fábrica." },
      { icon: "🧼", title: "Higiene", desc: "Sabonete, pasta de dente, absorventes, fraldas, fechados." },
      { icon: "🔧", title: "Ferramentas", desc: "Pás, facões, capacetes: equipamento para remoção de escombros e reconstrução." },
      { icon: "🦺", title: "Equipamento de resgate", desc: "Coletes, lanternas, cordas, conforme o catálogo da OIM de itens de emergência." },
    ],
    medsH2: "Regras da OMS para medicamentos",
    medsP:
      "Seguindo as WHO Guidelines for Medicine Donations, um medicamento só é aceito se tiver pelo menos 365 dias de validade restante na data de recebimento, e se puder ser registrado com denominação INN (DCI), forma farmacêutica, concentração, lote e validade. As substâncias controladas ficam bloqueadas: não são aceitas em nenhuma circunstância.",
    foodH2: "Regras para alimentos",
    foodP:
      "Os alimentos doados devem ter pelo menos 180 dias de validade restante (esse limite é configurável por tipo de produto). Devem ser não perecíveis e vir na embalagem original e lacrada.",
    noDonarH2: "O que NÃO pode ser doado",
    noDonar: [
      "Medicamentos com menos de 365 dias de validade restante, ou sem lote/validade legível.",
      "Substâncias controladas (bloqueadas automaticamente no registro).",
      "Alimentos perecíveis ou sem data de validade verificável.",
      "Roupas usadas ou itens que não correspondam a uma categoria do catálogo de ajuda humanitária.",
    ],
    emergencyH2: "O que doar depois de um terremoto, uma enchente ou um furacão",
    emergencyP:
      "As necessidades mudam com o tipo de emergência e com os dias que se passam desde o evento. Esta é uma lista geral de doações para desabrigados e atingidos; o que realmente falta em cada momento é o estoque dos centros que mostra, não uma lista fixa.",
    emergency: [
      { icon: "🏚️", title: "Terremoto ou sismo", desc: "Primeiros dias: água, alimentos prontos para consumo, material de curativo e lanternas. Depois: ferramentas, capacetes e luvas para a remoção de escombros." },
      { icon: "🌊", title: "Enchente", desc: "Água potável engarrafada antes de tudo, porque a da rede costuma ficar contaminada. Higiene, água sanitária, fraldas e alimentos que não precisem ser cozidos." },
      { icon: "🌀", title: "Furacão, tufão ou tempestade", desc: "Água, mantimentos não perecíveis, higiene e equipamento para desobstruir e consertar: pás, lonas e cordas. Lanternas, porque a energia demora a voltar." },
    ],
    faqTitle: "Perguntas frequentes",
    faq: [
      { q: "O que doar depois de um terremoto?", a: "Nos primeiros dias, água engarrafada, alimentos não perecíveis prontos para consumo, itens de higiene e material de curativo. Quando começa a remoção de escombros, ferramentas, capacetes e luvas. Antes de comprar, confira o que falta no estoque dos centros: o que sobra fica parado em um depósito." },
      { q: "Quais mantimentos são doados a pessoas desabrigadas?", a: "Alimentos não perecíveis na embalagem original, com pelo menos 180 dias de validade restante: enlatados com abertura fácil, arroz, feijão, macarrão, aveia e leite em pó ou longa vida. Evite o que estraga ou precisa de refrigeração." },
      { q: "Posso doar roupas usadas?", a: "Em geral, não. Separar, lavar e transportar roupas custa mais do que elas contribuem, e ocupam espaço de carga necessário para água, mantimentos e medicamentos." },
      { q: "Posso doar medicamentos?", a: "Sim, se tiverem pelo menos 365 dias de validade restante, lote e validade legíveis e não forem substâncias controladas, como pedem as diretrizes da OMS para doação de medicamentos." },
    ],
    ctaLead: "Veja o que é necessário agora mesmo",
    ctaInventory: "Ver estoque disponível",
    ctaGuide: "Como organizar um centro de coleta",
    crumbHome: "Início",
    crumbGuias: "Guias",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>
}): Promise<Metadata> {
  const { lang } = await params
  const c = CONTENT[lang]
  const ogImage = ogImageUrl(c.metaTitle, c.ogEyebrow)
  return {
    title: c.metaTitle,
    description: c.description,
    alternates: alternates(KEY, lang),
    openGraph: { title: c.ogTitle, description: c.description, images: [ogImage] },
    twitter: { card: "summary_large_image", title: c.ogTitle, description: c.description, images: [ogImage] },
  }
}

export default async function QueSePuedeDonarGuidePage({
  params,
}: {
  params: Promise<{ lang: Locale }>
}) {
  const { lang: locale } = await params
  const dict = await getDictionary(locale)
  const c = CONTENT[locale]

  const crumbs = [
    { name: c.crumbHome, path: localizedPath("", locale) },
    { name: c.crumbGuias, path: localizedPath("guias", locale) },
    { name: c.metaTitle, path: localizedPath(KEY, locale) },
  ]
  const dates = CONTENT_DATES[KEY]
  const structuredData = [
    articleSchema({
      title: c.metaTitle,
      description: c.description,
      path: localizedPath(KEY, locale),
      locale,
      datePublished: dates?.published,
      dateModified: dates?.modified,
    }),
    breadcrumbSchema(crumbs),
    faqSchema(c.faq),
  ]

  return (
    <>
      <JsonLd data={structuredData} />
      <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <HomeNav
          dict={dict.nav}
          locale={locale}
          localeLinks={{ es: localizedPath(KEY, "es"), en: localizedPath(KEY, "en"), pt: localizedPath(KEY, "pt") }}
        />
        <div className="h-[56px] md:hidden" />

        <article className="px-5 md:px-[46px] pt-[26px] md:pt-[56px] pb-16 md:pb-20">
          <div className="max-w-[680px] mx-auto">
            <div className="mb-4">
              <Breadcrumbs items={crumbs} />
            </div>

            <div
              className="text-[10.5px] md:text-[12px] mb-3"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "#946A00",
                fontWeight: 700,
              }}
            >
              <span style={{ width: 18, height: 1.5, background: "#906400", display: "inline-block" }} />
              {c.eyebrow}
            </div>

            <h1
              className="text-[28px] md:text-[38px] mb-5"
              style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, lineHeight: 1.15, margin: "0 0 20px" }}
            >
              {c.h1}
            </h1>

            {dates && (
              <p className="text-[12.5px] mb-6" style={{ color: "#8A8073" }}>
                <Link href={localizedPath("nosotros", locale)} style={{ color: "#906400", fontWeight: 600 }}>
                  {authorByline(locale)}
                </Link>
                {" · "}
                {updatedLabel(locale)} {formatContentDate(dates.modified, locale)}
              </p>
            )}

            <p className="text-[15px] md:text-[17px] mb-8" style={{ color: "#5C5347", lineHeight: 1.65 }}>
              {c.intro}
            </p>

            <h2 style={h2Style}>{c.categoriesH2}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
              {c.categorias.map((cat) => (
                <div
                  key={cat.title}
                  className="flex gap-3 items-start p-4"
                  style={{ border: "1px solid #EEE6D4", borderRadius: 12, background: "#fff" }}
                >
                  <span className="text-[22px] flex-none leading-none mt-0.5">{cat.icon}</span>
                  <div>
                    <p className="text-[14px] font-semibold mb-1" style={{ color: "#2B2723" }}>{cat.title}</p>
                    <p className="text-[13px]" style={{ margin: 0, color: "#6E6557", lineHeight: 1.5 }}>{cat.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 style={h2Style}>{c.medsH2}</h2>
            <p style={pStyle}>{c.medsP}</p>

            <h2 style={h2Style}>{c.foodH2}</h2>
            <p style={pStyle}>{c.foodP}</p>

            <h2 style={h2Style}>{c.noDonarH2}</h2>
            <ul className="mb-8" style={{ paddingLeft: 20 }}>
              {c.noDonar.map((item) => (
                <li key={item} className="text-[14.5px] mb-2" style={{ color: "#5C5347", lineHeight: 1.6 }}>
                  {item}
                </li>
              ))}
            </ul>

            <h2 style={h2Style}>{c.emergencyH2}</h2>
            <p style={pStyle}>{c.emergencyP}</p>
            <div className="grid grid-cols-1 gap-3 mt-4 mb-10">
              {c.emergency.map((item) => (
                <div
                  key={item.title}
                  className="flex gap-3 items-start p-4"
                  style={{ border: "1px solid #EEE6D4", borderRadius: 12, background: "#fff" }}
                >
                  <span className="text-[22px] flex-none leading-none mt-0.5">{item.icon}</span>
                  <div>
                    <p className="text-[14px] font-semibold mb-1" style={{ color: "#2B2723" }}>{item.title}</p>
                    <p className="text-[13px]" style={{ margin: 0, color: "#6E6557", lineHeight: 1.5 }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-10">
              <FaqSection items={c.faq} title={c.faqTitle} />
            </div>

            <div
              className="p-6 md:p-8 text-center"
              style={{ border: "1px solid #EEE6D4", borderRadius: 14, background: "#fff" }}
            >
              <p className="text-[15px] mb-4" style={{ color: "#2B2723", fontWeight: 600 }}>
                {c.ctaLead}
              </p>
              <div className="flex flex-col md:flex-row gap-3 justify-center">
                <Link
                  href={localizedPath("necesidades", locale)}
                  className="inline-flex items-center justify-center px-5 py-2.5"
                  style={{ background: "#1F5E8C", color: "#fff", fontWeight: 600, fontSize: 14, borderRadius: 99 }}
                >
                  {c.ctaInventory}
                </Link>
                <Link
                  href={localizedPath("guias/como-organizar-un-centro-de-acopio", locale)}
                  className="inline-flex items-center justify-center px-5 py-2.5"
                  style={{ border: "1.5px solid #E6D4A6", color: "#2B2723", fontWeight: 600, fontSize: 14, borderRadius: 99 }}
                >
                  {c.ctaGuide}
                </Link>
              </div>
            </div>
          </div>
        </article>

        <HomeFooter dict={dict.footer} locale={locale} />
      </div>
    </>
  )
}

const h2Style: React.CSSProperties = {
  fontFamily: "var(--font-source-serif)",
  fontWeight: 600,
  fontSize: 21,
  color: "#2B2723",
  margin: "32px 0 12px",
}

const pStyle: React.CSSProperties = {
  color: "#5C5347",
  lineHeight: 1.65,
  fontSize: 15,
  margin: "0 0 8px",
}
