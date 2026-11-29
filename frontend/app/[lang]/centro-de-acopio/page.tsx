import Link from "next/link"
import type { Metadata } from "next"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import { CtaLink } from "@/components/CtaLink"
import { FaqSection } from "@/components/FaqSection"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { getDictionary } from "@/lib/i18n"
import { ogImageUrl, alternates } from "@/lib/seo"
import { type SiteLocale, localizedPath } from "@/lib/routes"
import { JsonLd } from "@/components/JsonLd"
import { faqSchema, breadcrumbSchema } from "@/lib/structured-data"

const KEY = "centro-de-acopio"

interface Differ {
  icon: string
  title: string
  desc: string
}
interface Faq {
  q: string
  a: string
}
interface Content {
  metaTitle: string
  ogTitle: string
  description: string
  ogEyebrow: string
  eyebrow: string
  h1: string
  heroP: string
  heroCta: string
  whatH2: string
  whatP: string
  differsH2: string
  differs: Differ[]
  faqTitle: string
  faq: Faq[]
  finalH2: string
  finalCta: string
  crossHumanitarianText: string
  crossHumanitarianLink: string
  crossGuideLink: string
  crossCompareLink: string
  crumbHome: string
  crumbSelf: string
}

const CONTENT: Record<SiteLocale, Content> = {
  es: {
    metaTitle: "Centro de acopio: qué es y software para gestionarlo",
    ogTitle: "Software para centro de acopio — Araguaney",
    description:
      "¿Qué es un centro de acopio y qué software necesita? Araguaney estandariza el registro por ítem, las cajas homogéneas con QR, el manifiesto exportable y el panel nacional en tiempo real.",
    ogEyebrow: "Centro de acopio",
    eyebrow: "Software para centros de acopio",
    h1: "El estándar para registrar, empacar y enviar donaciones de tu centro de acopio",
    heroP:
      "Araguaney registra cada donación en especie por ítem, la empaca en cajas homogéneas con QR, la consolida en tarimas y envíos con manifiesto exportable: el mismo estándar que usan decenas de centros de acopio para coordinarse entre sí.",
    heroCta: "Sumar mi centro de acopio",
    whatH2: "¿Qué es un centro de acopio?",
    whatP:
      "Un centro de acopio, también llamado punto de acopio o centro de acopio de víveres, recibe donaciones en especie (medicamentos, alimentos, agua, higiene, herramientas) para canalizarlas hacia zonas afectadas por una emergencia. Cuando varios centros operan cada uno con su propio método, es imposible saber qué hay disponible a nivel nacional o preparar un envío que cumpla las reglas de un régimen de ayuda humanitaria: cajas homogéneas y manifiesto detallado. Sin ese orden, los envíos se atoran.",
    differsH2: "Todo lo que necesita un centro de acopio",
    differs: [
      { icon: "📦", title: "Caja homogénea + QR", desc: "Un solo producto, lote y caducidad por caja. QR y etiqueta impresos al sellar: trazable de punta a punta." },
      { icon: "📋", title: "Manifiesto exportable", desc: "Packing list lista para aduana en un clic, generada a partir de las tarimas y cajas de cada envío." },
      { icon: "🗺️", title: "Panel nacional en tiempo real", desc: "Suma el stock de todos los centros de acopio conectados: qué hay, cuánto y dónde." },
      { icon: "💊", title: "Validación de medicamentos", desc: "Vida útil mínima, denominación INN y bloqueo de sustancias controladas según lineamientos de la OMS." },
      { icon: "🔒", title: "Privacidad mínima por diseño", desc: "De personas beneficiarias no se registra nada. En el mostrador la donación es anónima por default y registrar al donante es una casilla opcional, con plazo declarado y purga automática." },
    ],
    faqTitle: "Preguntas frecuentes",
    faq: [
      { q: "¿Qué es un centro de acopio?", a: "Es un punto físico donde se reciben, clasifican y preparan donaciones en especie para canalizarlas hacia zonas afectadas por una emergencia. No entrega ayuda al beneficiario final: prepara y consolida la carga para su envío." },
      { q: "¿Cómo se dice centro de acopio en inglés?", a: "Collection center o donation collection center. Para el lugar donde la gente deja sus donaciones también se usa donation drop-off point, y a lo que se recibe se le llama relief supplies." },
      { q: "¿Cuánto cuesta el software de Araguaney?", a: "Es gratuito para centros de acopio y coordinaciones humanitarias: registro por ítem, cajas con QR, manifiestos y panel agregado, sin costo de licencia ni límite de cajas." },
      { q: "¿Qué diferencia a Araguaney de una hoja de cálculo?", a: "Valida reglas de donación (caducidad, controlados), genera QR y manifiestos automáticamente, registra la trazabilidad de cada caja al envío y suma el stock de varios centros en un panel nacional, cosas que una hoja no hace." },
      { q: "¿Se puede usar para cualquier emergencia?", a: "Sí. El estándar es genérico: sismos, inundaciones, incendios o crisis migratorias. No está atado a un evento específico." },
    ],
    finalH2: "Conecta tu centro de acopio con el estándar nacional",
    finalCta: "Sumar mi centro de acopio",
    crossHumanitarianText: "¿Coordinas ayuda para otro tipo de emergencia? ",
    crossHumanitarianLink: "Conoce Araguaney para ayuda humanitaria →",
    crossGuideLink: "Guía: cómo organizar un centro de acopio →",
    crossCompareLink: "¿Usas Excel? Compara la hoja de cálculo con Araguaney →",
    crumbHome: "Inicio",
    crumbSelf: "Centro de acopio",
  },
  en: {
    metaTitle: "Donation collection center software",
    ogTitle: "Collection center software — Araguaney",
    description:
      "What is a collection center and what software does it need? Araguaney standardizes donation tracking: item-level intake, homogeneous boxes with QR codes, the exportable manifest, and a national dashboard in real time.",
    ogEyebrow: "Collection center",
    eyebrow: "Collection center software",
    h1: "The standard to register, pack and ship your collection center's donations",
    heroP:
      "Araguaney registers every in-kind donation item by item, packs it into homogeneous boxes with QR codes, and consolidates it into pallets and shipments with an exportable manifest: the same standard dozens of collection centers use to coordinate with one another.",
    heroCta: "Add my collection center",
    whatH2: "What is a collection center?",
    whatP:
      "A collection center, also called a donation drop-off point or relief supply center, receives in-kind donations (medicine, food, water, hygiene, tools) to channel them toward areas hit by an emergency. When several centers each work their own way, it's impossible to know what's available nationally or to prepare a shipment that meets the rules of a humanitarian aid regime: homogeneous boxes and a detailed manifest. Without that order, shipments get stuck.",
    differsH2: "Everything a collection center needs",
    differs: [
      { icon: "📦", title: "Homogeneous box + QR", desc: "One product, batch and expiry per box. QR and label printed on sealing: traceable end to end." },
      { icon: "📋", title: "Exportable manifest", desc: "A customs-ready packing list in one click, generated from each shipment's pallets and boxes." },
      { icon: "🗺️", title: "National dashboard in real time", desc: "Adds up the stock of every connected collection center: what there is, how much, and where." },
      { icon: "💊", title: "Medicine validation", desc: "Minimum shelf life, INN name, and blocking of controlled substances per WHO guidelines." },
      { icon: "🔒", title: "Minimal data by design", desc: "Nothing is recorded about aid recipients. At the counter the donation is anonymous by default and recording the donor is an optional checkbox, with a declared retention period and automatic purge." },
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "What is a collection center?", a: "It's a physical point where in-kind donations are received, sorted and prepared to channel toward areas hit by an emergency. It doesn't hand aid to the final beneficiary: it prepares and consolidates the cargo for shipping." },
      { q: "How much does Araguaney's software cost?", a: "It's free for collection centers and humanitarian coordinations: item-level intake, boxes with QR, manifests and an aggregated dashboard, with no license fee and no box limit." },
      { q: "How is Araguaney different from a spreadsheet?", a: "It validates donation rules (expiry, controlled items), generates QR codes and manifests automatically, records the traceability of every box to shipment, and adds up the stock of several centers in a national dashboard, things a spreadsheet doesn't do." },
      { q: "Can it be used for any emergency?", a: "Yes. The standard is generic: earthquakes, floods, fires or migration crises. It isn't tied to a specific event." },
    ],
    finalH2: "Connect your collection center to the national standard",
    finalCta: "Add my collection center",
    crossHumanitarianText: "Coordinating aid for another kind of emergency? ",
    crossHumanitarianLink: "Discover Araguaney for humanitarian aid →",
    crossGuideLink: "Guide: how to organize a collection center →",
    crossCompareLink: "On Excel? Compare the spreadsheet with Araguaney →",
    crumbHome: "Home",
    crumbSelf: "Collection center",
  },
  pt: {
    metaTitle: "Centro de coleta: o que é e software para gerenciá-lo",
    ogTitle: "Software para centro de coleta | Araguaney",
    description:
      "O que é um centro de coleta e de que software ele precisa? O Araguaney padroniza o registro por item, as caixas homogêneas com QR, o manifesto exportável e o painel nacional em tempo real.",
    ogEyebrow: "Centro de coleta",
    eyebrow: "Software para centros de coleta",
    h1: "O padrão para registrar, embalar e enviar as doações do seu centro de coleta",
    heroP:
      "O Araguaney registra cada doação em espécie item por item, embala tudo em caixas homogêneas com QR e consolida em paletes e remessas com manifesto exportável: o mesmo padrão que dezenas de centros de coleta usam para se coordenar entre si.",
    heroCta: "Cadastrar meu centro de coleta",
    whatH2: "O que é um centro de coleta?",
    whatP:
      "Um centro de coleta, também chamado de ponto de coleta ou posto de arrecadação, recebe doações em espécie (medicamentos, alimentos, água, higiene, ferramentas) para encaminhá-las às áreas atingidas por uma emergência. Quando vários centros trabalham cada um com seu próprio método, é impossível saber o que há disponível no país ou preparar uma remessa que cumpra as regras de um regime de ajuda humanitária: caixas homogêneas e manifesto detalhado. Sem essa ordem, as remessas ficam travadas.",
    differsH2: "Tudo o que um centro de coleta precisa",
    differs: [
      { icon: "📦", title: "Caixa homogênea + QR", desc: "Um só produto, lote e validade por caixa. QR e etiqueta impressos ao lacrar: rastreável de ponta a ponta." },
      { icon: "📋", title: "Manifesto exportável", desc: "Packing list pronto para a alfândega em um clique, gerado a partir dos paletes e caixas de cada remessa." },
      { icon: "🗺️", title: "Painel nacional em tempo real", desc: "Soma o estoque de todos os centros de coleta conectados: o que há, quanto e onde." },
      { icon: "💊", title: "Validação de medicamentos", desc: "Validade mínima, denominação INN e bloqueio de substâncias controladas segundo as diretrizes da OMS." },
      { icon: "🔒", title: "Privacidade mínima por design", desc: "Nada é registrado sobre as pessoas beneficiárias. No balcão a doação é anônima por padrão e registrar quem doa é uma opção, com prazo declarado e exclusão automática." },
    ],
    faqTitle: "Perguntas frequentes",
    faq: [
      { q: "O que é um centro de coleta?", a: "É um ponto físico onde as doações em espécie são recebidas, separadas e preparadas para serem encaminhadas às áreas atingidas por uma emergência. Ele não entrega ajuda ao beneficiário final: prepara e consolida a carga para o envio." },
      { q: "Quanto custa o software do Araguaney?", a: "É gratuito para centros de coleta e coordenações humanitárias: registro por item, caixas com QR, manifestos e painel agregado, sem custo de licença nem limite de caixas." },
      { q: "Qual a diferença entre o Araguaney e uma planilha?", a: "Ele valida regras de doação (validade, controlados), gera QR e manifestos automaticamente, registra a rastreabilidade de cada caixa até a remessa e soma o estoque de vários centros em um painel nacional, coisas que uma planilha não faz." },
      { q: "Pode ser usado em qualquer emergência?", a: "Sim. O padrão é genérico: terremotos, enchentes, incêndios ou crises migratórias. Não está preso a um evento específico." },
    ],
    finalH2: "Conecte seu centro de coleta ao padrão nacional",
    finalCta: "Cadastrar meu centro de coleta",
    crossHumanitarianText: "Coordena ajuda para outro tipo de emergência? ",
    crossHumanitarianLink: "Conheça o Araguaney para ajuda humanitária →",
    crossGuideLink: "Guia: como organizar um centro de coleta →",
    crossCompareLink: "Usa Excel? Compare a planilha com o Araguaney →",
    crumbHome: "Início",
    crumbSelf: "Centro de coleta",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: SiteLocale }>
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

export default async function CollectionCenterPage({
  params,
}: {
  params: Promise<{ lang: SiteLocale }>
}) {
  const { lang: locale } = await params
  const dict = await getDictionary(locale)
  const c = CONTENT[locale]

  const crumbs = [
    { name: c.crumbHome, path: localizedPath("", locale) },
    { name: c.crumbSelf, path: localizedPath(KEY, locale) },
  ]
  const structuredData = [faqSchema(c.faq), breadcrumbSchema(crumbs)]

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

        {/* ── Hero ── */}
        <div className="px-5 md:px-[46px] pt-[26px] md:pt-[64px] pb-10 md:pb-[56px]">
          <div className="max-w-[720px]">
            <div className="mb-4">
              <Breadcrumbs items={crumbs} />
            </div>
            <div
              className="text-[10.5px] md:text-[12px] mb-3"
              style={{ display: "inline-flex", alignItems: "center", gap: 7, letterSpacing: "0.1em", textTransform: "uppercase", color: "#946A00", fontWeight: 700 }}
            >
              <span style={{ width: 18, height: 1.5, background: "#906400", display: "inline-block" }} />
              {c.eyebrow}
            </div>
            <h1
              className="text-[30px] md:text-[46px] mb-4"
              style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.3px", margin: "0 0 16px" }}
            >
              {c.h1}
            </h1>
            <p className="text-[14.5px] md:text-[17px] mb-8" style={{ color: "#5C5347", lineHeight: 1.6, maxWidth: 560 }}>
              {c.heroP}
            </p>
            <CtaLink
              href={localizedPath("registrar-centro", locale)}
              ctaLabel="centro_de_acopio_hero"
              className="inline-flex items-center justify-center px-[26px] py-[14px]"
              style={{ background: "#1F5E8C", color: "#fff", fontWeight: 600, fontSize: 15, boxShadow: "0 12px 24px -10px rgba(31,94,140,.6)", borderRadius: 99 }}
            >
              {c.heroCta}
            </CtaLink>
          </div>
        </div>

        {/* ── What is a collection center ── */}
        <div className="px-5 md:px-[46px] py-10 md:py-[56px]" style={{ background: "#fff", borderTop: "1px solid #EFE7D6" }}>
          <div className="max-w-[720px] mx-auto">
            <h2 className="text-[22px] md:text-[30px] mb-4" style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, margin: "0 0 16px" }}>
              {c.whatH2}
            </h2>
            <p className="text-[14.5px] md:text-[16px]" style={{ color: "#5C5347", lineHeight: 1.65 }}>
              {c.whatP}
            </p>
          </div>
        </div>

        {/* ── Differentiators ── */}
        <div className="px-5 md:px-[46px] py-12 md:py-[64px]" style={{ background: "#FBF7EE", borderTop: "1px solid #EFE7D6" }}>
          <div className="max-w-[880px] mx-auto">
            <h2 className="text-[22px] md:text-[30px] mb-8 md:mb-10" style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, margin: "0 0 32px" }}>
              {c.differsH2}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              {c.differs.map((item) => (
                <div key={item.title} className="flex gap-4 items-start p-5" style={{ border: "1px solid #EEE6D4", borderRadius: 14, background: "#fff" }}>
                  <span className="text-[26px] flex-none leading-none mt-0.5">{item.icon}</span>
                  <div>
                    <h3 className="text-[15px] md:text-[16px] mb-1.5" style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, color: "#2B2723", margin: "0 0 6px" }}>
                      {item.title}
                    </h3>
                    <p className="text-[13px] md:text-[14px]" style={{ margin: 0, color: "#6E6557", lineHeight: 1.55 }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── FAQ ── */}
        <div className="px-5 md:px-[46px] py-12 md:py-[56px]" style={{ borderTop: "1px solid #EFE7D6" }}>
          <FaqSection items={c.faq} title={c.faqTitle} />
        </div>

        {/* ── Final CTA + cross-links ── */}
        <div className="px-5 md:px-[46px] py-12 md:py-[64px] text-center" style={{ background: "#fff", borderTop: "1px solid #EFE7D6" }}>
          <h2 className="text-[22px] md:text-[28px] mb-4" style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, margin: "0 0 16px" }}>
            {c.finalH2}
          </h2>
          <CtaLink
            href={localizedPath("registrar-centro", locale)}
            ctaLabel="centro_de_acopio_final"
            className="inline-flex items-center justify-center px-[26px] py-[14px] mb-4"
            style={{ background: "#1F5E8C", color: "#fff", fontWeight: 600, fontSize: 15, borderRadius: 99, boxShadow: "0 12px 24px -10px rgba(31,94,140,.6)" }}
          >
            {c.finalCta}
          </CtaLink>
          <p className="text-[13.5px] mb-2" style={{ color: "#6E6557" }}>
            {c.crossHumanitarianText}
            <Link href={localizedPath("ayuda-humanitaria", locale)} style={{ color: "#1F5E8C", fontWeight: 600 }}>
              {c.crossHumanitarianLink}
            </Link>
          </p>
          <p className="text-[13.5px] mb-2" style={{ color: "#6E6557" }}>
            <Link href={localizedPath("guias/como-organizar-un-centro-de-acopio", locale)} style={{ color: "#1F5E8C", fontWeight: 600 }}>
              {c.crossGuideLink}
            </Link>
          </p>
          <p className="text-[13.5px]" style={{ color: "#6E6557" }}>
            <Link href={localizedPath("alternativa-a-excel-para-donaciones", locale)} style={{ color: "#1F5E8C", fontWeight: 600 }}>
              {c.crossCompareLink}
            </Link>
          </p>
        </div>

        <HomeFooter dict={dict.footer} locale={locale} />
      </div>
    </>
  )
}
