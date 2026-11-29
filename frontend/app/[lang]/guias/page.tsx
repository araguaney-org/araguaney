import Link from "next/link"
import type { Metadata } from "next"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import { getDictionary } from "@/lib/i18n"
import { ogImageUrl, alternates, absoluteUrl } from "@/lib/seo"
import { type Locale, localizedPath, routeLocales } from "@/lib/routes"
import { ALL_GUIDES, type GuideListing } from "@/content/guides/registry"
import { JsonLd } from "@/components/JsonLd"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { breadcrumbSchema, type Schema } from "@/lib/structured-data"

const KEY = "guias"

interface Content {
  metaTitle: string
  description: string
  ogEyebrow: string
  eyebrow: string
  h1: string
  lede: string
  donorsH2: string
  centersH2: string
  glossaryText: string
  glossaryLink: string
  crumbHome: string
  crumbSelf: string
}

/* Las fichas de cada guía salen del catálogo (src/content/guides/registry.ts),
 * en el idioma de la página. Aquí solo vive el texto del índice. */
const CONTENT: Record<Locale, Content> = {
  es: {
    metaTitle: "Guías para donar y para centros de acopio",
    description:
      "Guías prácticas para saber qué donar después de un desastre, organizar un centro de acopio y preparar carga humanitaria que pase por aduana sin atorarse.",
    ogEyebrow: "Guías",
    eyebrow: "Guías",
    h1: "Guías de ayuda humanitaria",
    lede: "Qué donar y cómo hacerlo bien, y cómo operar un centro de acopio que sepa en todo momento qué tiene. Basadas en lineamientos de la OMS, IFRC/ICRC, IOM y el Manual Esfera.",
    donorsH2: "Para quien quiere donar o ayudar",
    centersH2: "Para quien opera un centro de acopio",
    glossaryText: "¿Dudas con un término? ",
    glossaryLink: "Consulta el glosario de ayuda humanitaria →",
    crumbHome: "Inicio",
    crumbSelf: "Guías",
  },
  en: {
    metaTitle: "Guides for donors and collection centers",
    description:
      "Practical guides on what to donate after a disaster, how to organize a collection center, and how to prepare humanitarian cargo that clears customs without getting stuck.",
    ogEyebrow: "Guides",
    eyebrow: "Guides",
    h1: "Humanitarian aid guides",
    lede: "What to donate and how to do it right, and how to run a collection center that always knows what it holds. Based on WHO, IFRC/ICRC, IOM and Sphere guidelines.",
    donorsH2: "For people who want to donate or help",
    centersH2: "For people who run a collection center",
    glossaryText: "Unsure about a term? ",
    glossaryLink: "Check the humanitarian aid glossary →",
    crumbHome: "Home",
    crumbSelf: "Guides",
  },
  pt: {
    metaTitle: "Guias para doar e para centros de coleta",
    description:
      "Guias práticos para saber o que doar depois de um desastre, organizar um centro de coleta e preparar carga humanitária que passe pela alfândega sem travar.",
    ogEyebrow: "Guias",
    eyebrow: "Guias",
    h1: "Guias de ajuda humanitária",
    lede: "O que doar e como fazer isso bem, e como operar um centro de coleta que saiba a todo momento o que tem. Baseados nas diretrizes da OMS, IFRC/ICRC, OIM e do Manual Esfera.",
    donorsH2: "Para quem quer doar ou ajudar",
    centersH2: "Para quem opera um centro de coleta",
    glossaryText: "Dúvidas com algum termo? ",
    glossaryLink: "Consulte o glossário de ajuda humanitária (em espanhol) →",
    crumbHome: "Início",
    crumbSelf: "Guias",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>
}): Promise<Metadata> {
  const { lang } = await params
  const c = CONTENT[lang]
  const ogImage = ogImageUrl(c.h1, c.ogEyebrow)
  return {
    title: c.metaTitle,
    description: c.description,
    alternates: alternates(KEY, lang),
    openGraph: { title: `${c.metaTitle} — Araguaney`, description: c.description, images: [ogImage] },
    twitter: { card: "summary_large_image", title: `${c.metaTitle} — Araguaney`, description: c.description, images: [ogImage] },
  }
}

export default async function GuiasIndexPage({
  params,
}: {
  params: Promise<{ lang: Locale }>
}) {
  const { lang: locale } = await params
  const dict = await getDictionary(locale)
  const c = CONTENT[locale]

  const crumbs = [
    { name: c.crumbHome, path: localizedPath("", locale) },
    { name: c.crumbSelf, path: localizedPath(KEY, locale) },
  ]
  const toCard = (g: GuideListing) => ({
    href: localizedPath(g.key, locale),
    title: g.title[locale],
    desc: g.desc[locale],
  })
  const groups = [
    { h2: c.donorsH2, guides: ALL_GUIDES.filter((g) => g.audience === "donors").map(toCard) },
    { h2: c.centersH2, guides: ALL_GUIDES.filter((g) => g.audience === "centers").map(toCard) },
  ]
  const guides = groups.flatMap((group) => group.guides)
  const structuredData: Schema[] = [
    breadcrumbSchema(crumbs),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: c.metaTitle,
      itemListElement: guides.map((guide, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: guide.title,
        url: absoluteUrl(guide.href),
      })),
    },
  ]

  return (
    <>
      <JsonLd data={structuredData} />
      <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <HomeNav
          dict={dict.nav}
          locale={locale}
          localeLinks={Object.fromEntries(routeLocales(KEY).map((l) => [l, localizedPath(KEY, l)]))}
        />
        <div className="h-[56px] md:hidden" />

        <div className="px-5 md:px-[46px] pt-[26px] md:pt-[56px] pb-16 md:pb-20 flex-1">
          <div className="max-w-[680px] mx-auto">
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
              className="text-[28px] md:text-[38px] mb-4"
              style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, lineHeight: 1.15, margin: "0 0 16px" }}
            >
              {c.h1}
            </h1>

            <p className="text-[15px] md:text-[17px] mb-9" style={{ color: "#5C5347", lineHeight: 1.65 }}>
              {c.lede}
            </p>

            {groups.map((group) => (
              <section key={group.h2} className="mb-10">
                <h2
                  className="text-[20px] md:text-[22px] mb-4"
                  style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, color: "#2B2723", margin: "0 0 16px" }}
                >
                  {group.h2}
                </h2>
                <div className="space-y-4">
                  {group.guides.map((guide) => (
                    <Link
                      key={guide.href}
                      href={guide.href}
                      className="block p-5 md:p-6 transition-colors"
                      style={{ border: "1px solid #EEE6D4", borderRadius: 14, background: "#fff" }}
                    >
                      <h3 className="text-[17px] md:text-[19px] mb-1.5" style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, color: "#2B2723", margin: "0 0 6px" }}>
                        {guide.title}
                      </h3>
                      <p className="text-[14px]" style={{ color: "#6E6557", lineHeight: 1.6, margin: 0 }}>
                        {guide.desc}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            ))}

            <p className="text-[14px] mt-8" style={{ color: "#6E6557" }}>
              {c.glossaryText}
              <Link href={localizedPath("glosario", locale)} style={{ color: "#1F5E8C", fontWeight: 600 }}>
                {c.glossaryLink}
              </Link>
            </p>
          </div>
        </div>

        <HomeFooter dict={dict.footer} locale={locale} />
      </div>
    </>
  )
}
