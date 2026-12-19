import type { Metadata } from "next"
import Link from "next/link"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import { getDictionary } from "@/lib/i18n"
import { ogImageUrl, alternates } from "@/lib/seo"
import { type SiteLocale, localeLinksFor, localizedPath } from "@/lib/routes"
import { campaignIndexEntries } from "@/lib/campaign-index"
import { EVENT_PAGE_COPY } from "@/lib/event-page-copy"
import { fetchPublicCampaigns } from "@/lib/public-campaigns-fetch"
import { fetchPublicPriorities } from "@/lib/public-priorities-fetch"

const KEY = "eventos"

// Índice público de campañas: /eventos, /en/events, /pt/eventos.
//
// Lista las mismas campañas que el sitemap (`GET /v1/public/campaigns`: activas,
// públicas y no generales) y, de cada una, solo lo que marca como urgente. Sin
// inventario, por la misma razón que /necesidades.
//
// Se renderiza al pedirla, no en el build: igual que /necesidades y el sitemap,
// el build no debe salir a la API.
export const dynamic = "force-dynamic"
export const revalidate = 300

const UI: Record<SiteLocale, {
  title: string; description: string; h1: string; subtitle: string
  empty: string; unavailable: string; needsLink: string; registerLink: string
  privacy: string; ogEyebrow: string
}> = {
  es: {
    title: "Campañas de ayuda humanitaria activas",
    description:
      "Las campañas de acopio abiertas en Araguaney: a dónde va la ayuda, qué urge en cada una y qué centros de acopio participan.",
    h1: "Campañas activas",
    subtitle:
      "Cada campaña reúne donaciones en especie para una emergencia. Abre una para ver qué urge, qué también se recibe y qué centros de acopio participan.",
    empty: "Por ahora no hay campañas públicas abiertas.",
    unavailable: "No pudimos cargar las campañas. Intenta de nuevo en unos minutos.",
    needsLink: "Qué se necesita en todas las campañas →",
    registerLink: "¿Coordinas un centro de acopio? Regístralo →",
    privacy: "Esta página es pública y no contiene información personal.",
    ogEyebrow: "Campañas",
  },
  en: {
    title: "Active humanitarian aid campaigns",
    description:
      "The collection campaigns open on Araguaney: where the aid goes, what each one urgently needs and which collection centers take part.",
    h1: "Active campaigns",
    subtitle:
      "Each campaign gathers in-kind donations for an emergency. Open one to see what's urgent, what's also accepted and which collection centers take part.",
    empty: "There are no open public campaigns right now.",
    unavailable: "We couldn't load the campaigns. Please try again in a few minutes.",
    needsLink: "What's needed across all campaigns →",
    registerLink: "Run a collection center? Register it →",
    privacy: "This page is public and contains no personal data.",
    ogEyebrow: "Campaigns",
  },
  pt: {
    title: "Campanhas de ajuda humanitária ativas",
    description:
      "As campanhas de coleta abertas no Araguaney: para onde vai a ajuda, o que é urgente em cada uma e quais centros de coleta participam.",
    h1: "Campanhas ativas",
    subtitle:
      "Cada campanha reúne doações em espécie para uma emergência. Abra uma para ver o que é urgente, o que também é recebido e quais centros de coleta participam.",
    empty: "No momento não há campanhas públicas abertas.",
    unavailable: "Não conseguimos carregar as campanhas. Tente novamente em alguns minutos.",
    needsLink: "O que é necessário em todas as campanhas →",
    registerLink: "Coordena um centro de coleta? Cadastre-o →",
    privacy: "Esta página é pública e não contém dados pessoais.",
    ogEyebrow: "Campanhas",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: SiteLocale }>
}): Promise<Metadata> {
  const { lang } = await params
  const { title, description, ogEyebrow } = UI[lang]
  const ogImage = ogImageUrl(title, ogEyebrow)
  return {
    title,
    description,
    alternates: alternates(KEY, lang),
    openGraph: { title, description, images: [ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  }
}

const linkStyle = { color: "#1F5E8C", fontWeight: 600 } as const

export default async function CampaignIndexPage({
  params,
}: {
  params: Promise<{ lang: SiteLocale }>
}) {
  const { lang: locale } = await params
  const dict = await getDictionary(locale)
  const t = UI[locale]
  const categoryLabels = dict.dashboard.national.categories as Record<string, string>
  const [campaigns, priorities] = await Promise.all([fetchPublicCampaigns(), fetchPublicPriorities()])
  const entries = campaignIndexEntries(
    campaigns ?? [],
    priorities?.campaigns ?? [],
    categoryLabels,
    locale,
  )
  const urgentLabel = EVENT_PAGE_COPY[locale].levelTitles.URGENT

  return (
    <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <HomeNav dict={dict.nav} locale={locale} localeLinks={localeLinksFor(KEY)} />
      {/* Compensa el HomeNav fijo en móvil para que el título no quede debajo. */}
      <div className="h-[56px] md:hidden" />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-12">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-zinc-900">{t.h1}</h1>
            <p className="mt-1 text-sm text-zinc-500">{t.subtitle}</p>
          </div>

          {entries.length > 0 ? (
            <ul className="space-y-3">
              {entries.map((entry) => (
                <li key={entry.slug}>
                  <Link
                    href={entry.href}
                    className="block rounded-xl border border-zinc-200 bg-white px-5 py-4 transition-colors hover:border-zinc-300"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-zinc-900">{entry.name}</span>
                      {entry.country && <span className="shrink-0 text-xs text-zinc-500">{entry.country}</span>}
                    </span>
                    {entry.urgent.length > 0 && (
                      <span className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                        <span className="rounded-full bg-[#FBE3DE] px-2.5 py-0.5 text-xs font-semibold text-[#9B2C1F]">
                          {urgentLabel}
                        </span>
                        <span className="text-zinc-700">{entry.urgent.join(" · ")}</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
              <p>{campaigns ? t.empty : t.unavailable}</p>
            </div>
          )}

          <p className="mt-8 flex flex-col items-center gap-2 text-sm">
            <Link href={localizedPath("necesidades", locale)} style={linkStyle}>
              {t.needsLink}
            </Link>
            <Link href={localizedPath("registrar-centro", locale)} style={linkStyle}>
              {t.registerLink}
            </Link>
          </p>

          <p className="mt-4 text-center text-xs text-zinc-500">{t.privacy}</p>
        </div>
      </main>
      <HomeFooter dict={dict.footer} locale={locale} />
    </div>
  )
}
