import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { JsonLd } from "@/components/JsonLd"
import { CtaLink } from "@/components/CtaLink"
import { getDictionary } from "@/lib/i18n"
import { ogImageUrl, alternates } from "@/lib/seo"
import { type SiteLocale, type RouteKey, localizedPath } from "@/lib/routes"
import { breadcrumbSchema, type Schema } from "@/lib/structured-data"
import { findNeedsCategory } from "@/lib/needs-categories"
import { EVENT_PAGE_COPY } from "@/lib/event-page-copy"
import { LEVEL_STYLE } from "@/components/CampaignPrioritiesSection"
import { prioritiesForCategory } from "@/lib/public-priorities"
import { fetchPublicPriorities } from "@/lib/public-priorities-fetch"

// Página editorial por categoría: qué se acepta y qué no, más qué campañas
// públicas marcan hoy esta categoría (y a qué nivel). Sin inventario: el stock
// sellado se leía como lista de compras y exponía la operación de los centros.
//
// ISR (revalidate 300), no generateStaticParams: a build-time fetch hangs the
// Vercel build (see app/sitemap.ts). Unknown slugs 404 via findNeedsCategory.
export const revalidate = 300

const UI: Record<SiteLocale, {
  eyebrow: string; donate: (l: string) => string
  campaignsTitle: string; campaignsSubtitle: string; noCampaigns: string; unavailable: string
  accepted: string; rejected: string; registerCta: (l: string) => string
  start: string; seeAll: string; guideLink: string
  crumbHome: string; crumbNeeds: string; ogEyebrow: string
}> = {
  es: {
    eyebrow: "Qué se necesita",
    donate: (l) => `Donar ${l.toLowerCase()}`,
    campaignsTitle: "Qué piden hoy las campañas",
    campaignsSubtitle: "Lo que cada campaña pública marca en esta categoría. Sin cantidades.",
    noCampaigns: "Por ahora ninguna campaña pública marca esta categoría. Las reglas de abajo aplican igual.",
    unavailable: "No pudimos cargar las prioridades de las campañas. Las reglas de abajo aplican igual.",
    accepted: "Qué se acepta",
    rejected: "Qué no se acepta",
    registerCta: (l) => `Registra donaciones de ${l.toLowerCase()} con Araguaney`,
    start: "Empezar ahora",
    seeAll: "Ver qué se necesita en todas las campañas",
    guideLink: "Guía completa: qué se puede donar →",
    crumbHome: "Inicio",
    crumbNeeds: "Qué se necesita",
    ogEyebrow: "Qué se necesita",
  },
  en: {
    eyebrow: "What's needed",
    donate: (l) => `Donate ${l.toLowerCase()}`,
    campaignsTitle: "What campaigns are asking for today",
    campaignsSubtitle: "What each public campaign flags in this category. No quantities.",
    noCampaigns: "No public campaign flags this category right now. The rules below still apply.",
    unavailable: "We couldn't load the campaigns' priorities. The rules below still apply.",
    accepted: "What's accepted",
    rejected: "What's not accepted",
    registerCta: (l) => `Register ${l.toLowerCase()} donations with Araguaney`,
    start: "Get started",
    seeAll: "See what's needed across all campaigns",
    guideLink: "Full guide: what can be donated →",
    crumbHome: "Home",
    crumbNeeds: "What's needed",
    ogEyebrow: "What's needed",
  },
  pt: {
    eyebrow: "O que é necessário",
    donate: (l) => `Doar ${l.toLowerCase()}`,
    campaignsTitle: "O que as campanhas pedem hoje",
    campaignsSubtitle: "O que cada campanha pública indica nesta categoria. Sem quantidades.",
    noCampaigns: "Por enquanto nenhuma campanha pública indica esta categoria. As regras abaixo valem do mesmo jeito.",
    unavailable: "Não conseguimos carregar as prioridades das campanhas. As regras abaixo valem do mesmo jeito.",
    accepted: "O que é aceito",
    rejected: "O que não é aceito",
    registerCta: (l) => `Registre doações de ${l.toLowerCase()} com o Araguaney`,
    start: "Começar agora",
    seeAll: "Ver o que é necessário em todas as campanhas",
    guideLink: "Guia completo: o que pode ser doado →",
    crumbHome: "Início",
    crumbNeeds: "O que é necessário",
    ogEyebrow: "O que é necessário",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: SiteLocale; category: string }>
}): Promise<Metadata> {
  const { lang, category } = await params
  const entry = findNeedsCategory(category)
  if (!entry) {
    return { title: "404", robots: { index: false, follow: false } }
  }
  const key = `necesidades/${entry.slug}` as RouteKey
  const c = entry[lang]
  const ogImage = ogImageUrl(`${UI[lang].eyebrow}: ${c.label}`, UI[lang].ogEyebrow)
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: alternates(key, lang),
    openGraph: { title: `${c.metaTitle} — Araguaney`, description: c.metaDescription, images: [ogImage] },
    twitter: { card: "summary_large_image", title: `${c.metaTitle} — Araguaney`, description: c.metaDescription, images: [ogImage] },
  }
}

export default async function NeedsCategoryPage({
  params,
}: {
  params: Promise<{ lang: SiteLocale; category: string }>
}) {
  const { lang: locale, category } = await params
  const entry = findNeedsCategory(category)
  if (!entry) notFound()

  const dict = await getDictionary(locale)
  const t = UI[locale]
  const c = entry[locale]
  const data = await fetchPublicPriorities()
  const campaigns = prioritiesForCategory(data?.campaigns ?? [], entry.category, locale)
  const levelTitles = EVENT_PAGE_COPY[locale].levelTitles

  const key = `necesidades/${entry.slug}` as RouteKey
  const crumbs = [
    { name: t.crumbHome, path: localizedPath("", locale) },
    { name: t.crumbNeeds, path: localizedPath("necesidades", locale) },
    { name: c.label, path: localizedPath(key, locale) },
  ]
  const structuredData: Schema[] = [breadcrumbSchema(crumbs)]

  return (
    <>
      <JsonLd data={structuredData} />
      <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <HomeNav
          dict={dict.nav}
          locale={locale}
          localeLinks={{
            es: localizedPath(key, "es"),
            en: localizedPath(key, "en"),
            pt: localizedPath(key, "pt"),
          }}
        />
        <div className="h-[56px] md:hidden" />

        <article className="px-5 md:px-[46px] pt-[26px] md:pt-[56px] pb-16 md:pb-20 flex-1">
          <div className="max-w-[680px] mx-auto">
            <div className="mb-4">
              <Breadcrumbs items={crumbs} />
            </div>

            <div
              className="text-[10.5px] md:text-[12px] mb-3"
              style={{ display: "inline-flex", alignItems: "center", gap: 7, letterSpacing: "0.1em", textTransform: "uppercase", color: "#946A00", fontWeight: 700 }}
            >
              <span style={{ width: 18, height: 1.5, background: "#906400", display: "inline-block" }} />
              {t.eyebrow}
            </div>

            <h1
              className="text-[28px] md:text-[38px] mb-4"
              style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, lineHeight: 1.15, margin: "0 0 16px" }}
            >
              <span aria-hidden style={{ marginRight: 10 }}>{entry.emoji}</span>
              {t.donate(c.label)}
            </h1>

            <p className="text-[15px] md:text-[17px] mb-8" style={{ color: "#5C5347", lineHeight: 1.65 }}>
              {c.intro}
            </p>

            {/* ── Qué marcan las campañas públicas en esta categoría ── */}
            <section className="mb-10">
              <h2 style={{ ...h2Style, margin: "0 0 4px" }}>{t.campaignsTitle}</h2>
              <p className="text-[13px] mb-4" style={{ color: "#6E6557" }}>{t.campaignsSubtitle}</p>
              {campaigns.length === 0 ? (
                <p className="p-5 text-[14px]" style={{ border: "1px solid #EEE6D4", borderRadius: 14, background: "#fff", color: "#5C5347", margin: 0 }}>
                  {data ? t.noCampaigns : t.unavailable}
                </p>
              ) : (
                <ul className="space-y-3" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {campaigns.map((campaign) => (
                    <li key={campaign.slug} className="p-5" style={{ border: "1px solid #EEE6D4", borderRadius: 14, background: "#fff" }}>
                      <Link href={campaign.href} style={{ color: "#1F5E8C", fontWeight: 600, fontSize: 15 }}>
                        {campaign.name} →
                      </Link>
                      <ul className="mt-2 space-y-1.5" style={{ listStyle: "none", padding: 0 }}>
                        {campaign.priorities.map((priority, i) => (
                          <li key={`${priority.product_display_name ?? ""}-${i}`} className="text-[14px]" style={{ color: "#5C5347", lineHeight: 1.5 }}>
                            <span style={{ color: LEVEL_STYLE[priority.level].accent, fontWeight: 600 }}>
                              {levelTitles[priority.level]}
                            </span>
                            {": "}
                            {priority.product_display_name ?? c.label}
                            {priority.note && <span style={{ color: "#6E6557" }}> ({priority.note})</span>}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <h2 style={h2Style}>{t.accepted}</h2>
            <ul className="mb-8 mt-2" style={{ listStyle: "none", padding: 0, margin: "8px 0 32px" }}>
              {c.accepted.map((item) => (
                <li key={item} className="flex gap-2.5 mb-2.5" style={{ color: "#5C5347", lineHeight: 1.55, fontSize: 15 }}>
                  <span aria-hidden style={{ color: "#1F5E8C", fontWeight: 700 }}>✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h2 style={h2Style}>{t.rejected}</h2>
            <ul className="mb-8 mt-2" style={{ listStyle: "none", padding: 0, margin: "8px 0 32px" }}>
              {c.rejected.map((item) => (
                <li key={item} className="flex gap-2.5 mb-2.5" style={{ color: "#6E6557", lineHeight: 1.55, fontSize: 15 }}>
                  <span aria-hidden style={{ color: "#B4563C", fontWeight: 700 }}>✗</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-10 p-6 md:p-8 text-center" style={{ border: "1px solid #EEE6D4", borderRadius: 14, background: "#fff" }}>
              <p className="text-[15px] mb-4" style={{ color: "#2B2723", fontWeight: 600 }}>
                {t.registerCta(c.label)}
              </p>
              <div className="flex flex-col md:flex-row gap-3 justify-center">
                <CtaLink
                  href={localizedPath("registrar-centro", locale)}
                  ctaLabel={`necesidades_${entry.slug}_final`}
                  className="inline-flex items-center justify-center px-5 py-2.5"
                  style={{ background: "#1F5E8C", color: "#fff", fontWeight: 600, fontSize: 14, borderRadius: 99 }}
                >
                  {t.start}
                </CtaLink>
                <Link
                  href={localizedPath("necesidades", locale)}
                  className="inline-flex items-center justify-center px-5 py-2.5"
                  style={{ border: "1.5px solid #E6D4A6", color: "#2B2723", fontWeight: 600, fontSize: 14, borderRadius: 99 }}
                >
                  {t.seeAll}
                </Link>
              </div>
              <p className="text-[13px] mt-4" style={{ color: "#6E6557" }}>
                <Link href={localizedPath("guias/que-se-puede-donar", locale)} style={{ color: "#1F5E8C", fontWeight: 600 }}>
                  {t.guideLink}
                </Link>
              </p>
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
