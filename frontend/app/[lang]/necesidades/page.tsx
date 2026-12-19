import type { Metadata } from "next"
import Link from "next/link"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import { PrioritiesOverview } from "@/components/PrioritiesOverview"
import { getDictionary } from "@/lib/i18n"
import { ogImageUrl, alternates } from "@/lib/seo"
import { type SiteLocale, type RouteKey, localizedChildPath, localizedPath } from "@/lib/routes"
import { NEEDS_CATEGORIES } from "@/lib/needs-categories"
import { EVENT_PAGE_COPY } from "@/lib/event-page-copy"
import { countryName } from "@/lib/event-seo"
import { aggregatePriorities } from "@/lib/public-priorities"
import { fetchPublicPriorities } from "@/lib/public-priorities-fetch"

const KEY = "necesidades"

// Qué marcan hoy las campañas públicas: urgente, también se recibe, no traer.
//
// Antes enseñaba el inventario sellado sumado entre centros, y se leía al revés:
// lo que más había parecía lo que más faltaba. Además exponía la operación de
// los centros (cuánto guarda cada categoría, los errores de captura). Ahora lee
// `GET /v1/public/priorities`; `GET /v1/public/needs` sigue en la API para
// clientes viejos, pero ninguna página lo usa.
//
// Rendered at request time, NOT prerendered at build. Under app/[lang] (which has
// static params per locale), Next would otherwise try to prerender /es|/en/necesidades
// at build and fetch the backend, which hangs/fails the Vercel build (same
// failure mode as app/sitemap.ts). force-dynamic keeps the fetch at request time.
export const dynamic = "force-dynamic"
export const revalidate = 300

const UI: Record<SiteLocale, {
  h1: string; subtitle: string; markedBy: string; campaignsTitle: string
  empty: string; unavailable: string; guideLink: string; registerLink: string
  categoriesTitle: string; categoriesSubtitle: string; privacy: string; ogEyebrow: string
  allCampaigns: string
}> = {
  es: {
    h1: "Qué se necesita",
    subtitle:
      "Lo que cada campaña pública marca hoy: qué urge, qué también se recibe y qué no traer por ahora. Sin cantidades: la coordinación de cada campaña lo actualiza conforme llegan las donaciones.",
    markedBy: "Lo marca:",
    campaignsTitle: "Campañas con prioridades publicadas",
    empty:
      "Por ahora ninguna campaña pública ha publicado prioridades. Mientras tanto, la guía general explica qué se puede donar en un centro de acopio.",
    unavailable: "No pudimos cargar las prioridades. Intenta de nuevo en unos minutos.",
    guideLink: "¿Qué se puede donar? →",
    registerLink: "¿Coordinas un centro de acopio? Regístralo →",
    categoriesTitle: "Reglas por categoría",
    categoriesSubtitle: "Qué se acepta y qué no en cada tipo de donación.",
    privacy: "Esta página es pública y no contiene información personal.",
    ogEyebrow: "Qué se necesita",
    allCampaigns: "Ver todas las campañas →",
  },
  en: {
    h1: "What's needed",
    subtitle:
      "What each public campaign flags today: what's urgent, what's also accepted and what not to bring for now. No quantities: each campaign's coordinators update it as donations arrive.",
    markedBy: "Flagged by:",
    campaignsTitle: "Campaigns with published priorities",
    empty:
      "No public campaign has published priorities yet. In the meantime, the general guide explains what can be donated at a collection center.",
    unavailable: "We couldn't load the priorities. Please try again in a few minutes.",
    guideLink: "What can be donated? →",
    registerLink: "Run a collection center? Register it →",
    categoriesTitle: "Rules by category",
    categoriesSubtitle: "What's accepted and what isn't for each type of donation.",
    privacy: "This page is public and contains no personal data.",
    ogEyebrow: "What's needed",
    allCampaigns: "See all campaigns →",
  },
  pt: {
    h1: "O que é necessário",
    subtitle:
      "O que cada campanha pública indica hoje: o que é urgente, o que também é recebido e o que não trazer por enquanto. Sem quantidades: a coordenação de cada campanha atualiza conforme as doações chegam.",
    markedBy: "Indicado por:",
    campaignsTitle: "Campanhas com prioridades publicadas",
    empty:
      "Por enquanto nenhuma campanha pública publicou prioridades. Enquanto isso, o guia geral explica o que pode ser doado num centro de coleta.",
    unavailable: "Não conseguimos carregar as prioridades. Tente novamente em alguns minutos.",
    guideLink: "O que pode ser doado? →",
    registerLink: "Coordena um centro de coleta? Cadastre-o →",
    categoriesTitle: "Regras por categoria",
    categoriesSubtitle: "O que é aceito e o que não é em cada tipo de doação.",
    privacy: "Esta página é pública e não contém dados pessoais.",
    ogEyebrow: "O que é necessário",
    allCampaigns: "Ver todas as campanhas →",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: SiteLocale }>
}): Promise<Metadata> {
  const { lang } = await params
  const dict = await getDictionary(lang)
  const { necesidades_title, necesidades_description } = dict.seo
  const ogImage = ogImageUrl(necesidades_title, UI[lang].ogEyebrow)
  return {
    title: necesidades_title,
    description: necesidades_description,
    alternates: alternates(KEY, lang),
    openGraph: { title: necesidades_title, description: necesidades_description, images: [ogImage] },
    twitter: { card: "summary_large_image", title: necesidades_title, description: necesidades_description, images: [ogImage] },
  }
}

const linkStyle = { color: "#1F5E8C", fontWeight: 600 } as const
const h2Class = "text-[18px] md:text-[20px] mb-1"
const h2Style = { fontFamily: "var(--font-source-serif)", fontWeight: 600 } as const

export default async function NeedsPage({
  params,
}: {
  params: Promise<{ lang: SiteLocale }>
}) {
  const { lang: locale } = await params
  const dict = await getDictionary(locale)
  const t = UI[locale]
  const categoryLabels = dict.dashboard.national.categories as Record<string, string>
  const data = await fetchPublicPriorities()
  const campaigns = data?.campaigns ?? []
  const levels = aggregatePriorities(campaigns, locale)

  return (
    <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <HomeNav
        dict={dict.nav}
        locale={locale}
        localeLinks={{
          es: localizedPath(KEY, "es"),
          en: localizedPath(KEY, "en"),
          pt: localizedPath(KEY, "pt"),
        }}
      />
      {/* Compensa el HomeNav fijo en móvil para que el título no quede debajo. */}
      <div className="h-[56px] md:hidden" />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-12">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-zinc-900">{t.h1}</h1>
            <p className="mt-1 text-sm text-zinc-500">{t.subtitle}</p>
          </div>

          {levels.length > 0 ? (
            <PrioritiesOverview
              levels={levels}
              levelTitles={EVENT_PAGE_COPY[locale].levelTitles}
              categoryLabels={categoryLabels}
              markedBy={t.markedBy}
            />
          ) : (
            <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 space-y-3">
              <p>{data ? t.empty : t.unavailable}</p>
              <p className="flex flex-col gap-1">
                <Link href={localizedPath("guias/que-se-puede-donar", locale)} style={linkStyle}>
                  {t.guideLink}
                </Link>
                <Link href={localizedPath("registrar-centro", locale)} style={linkStyle}>
                  {t.registerLink}
                </Link>
              </p>
            </div>
          )}

          {campaigns.length > 0 && (
            <section className="mt-10">
              <h2 className={h2Class} style={h2Style}>{t.campaignsTitle}</h2>
              <ul className="mt-3 space-y-2">
                {campaigns.map((campaign) => {
                  const country = countryName(campaign.destination_country, locale)
                  return (
                    <li key={campaign.slug}>
                      <Link
                        href={localizedChildPath("eventos", campaign.slug, locale)}
                        className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-3 transition-colors hover:border-zinc-300"
                      >
                        <span className="font-medium text-zinc-900">{campaign.name}</span>
                        {country && <span className="text-xs text-zinc-500">{country}</span>}
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <p className="mt-3 text-sm">
                <Link href={localizedPath("eventos", locale)} style={linkStyle}>
                  {t.allCampaigns}
                </Link>
              </p>
            </section>
          )}

          <section className="mt-10">
            <h2 className={h2Class} style={h2Style}>{t.categoriesTitle}</h2>
            <p className="text-sm text-zinc-500">{t.categoriesSubtitle}</p>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {NEEDS_CATEGORIES.map((entry) => (
                <li key={entry.slug}>
                  <Link
                    href={localizedPath(`necesidades/${entry.slug}` as RouteKey, locale)}
                    className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition-colors hover:border-zinc-300"
                  >
                    <span aria-hidden>{entry.emoji}</span>
                    <span className="font-medium text-zinc-900">{entry[locale].label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {levels.length > 0 && (
            <p className="mt-8 text-center text-sm">
              <Link href={localizedPath("guias/que-se-puede-donar", locale)} style={linkStyle}>
                {t.guideLink}
              </Link>
            </p>
          )}

          <p className="mt-4 text-center text-xs text-zinc-500">{t.privacy}</p>
        </div>
      </main>
      <HomeFooter dict={dict.footer} locale={locale} />
    </div>
  )
}
