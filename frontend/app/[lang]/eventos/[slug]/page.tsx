import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import { CampaignPrioritiesSection } from "@/components/CampaignPrioritiesSection"
import { getDictionary } from "@/lib/i18n"
import { childAlternates, ogImageUrl } from "@/lib/seo"
import { eventSeo } from "@/lib/event-seo"
import { CATEGORY_EMOJI, EVENT_PAGE_COPY } from "@/lib/event-page-copy"
import { JsonLd } from "@/components/JsonLd"
import { breadcrumbSchema, eventSchema, type Schema } from "@/lib/structured-data"
import { groupCampaignCenters } from "@/lib/campaign-centers"
import { pluralWord } from "@/lib/plural"
import {
  LOCALE_TAGS,
  childLocaleLinks,
  localizedChildPath,
  localizedPath,
  resolveLocale,
} from "@/lib/routes"
import type { PublicCampaign } from "@/types"

// Ficha pública de una campaña, en es/en/pt. El texto fijo se traduce; el
// nombre y la descripción de la campaña son de quien la administra y se
// enseñan tal cual, en el idioma en que se escribieron.
export const revalidate = 300

const API_URL = process.env.API_URL ?? "http://localhost:8000"

async function fetchCampaign(slug: string): Promise<PublicCampaign | null> {
  try {
    const res = await fetch(`${API_URL}/v1/public/campaigns/${encodeURIComponent(slug)}`, {
      // Una sola etiqueta para los tres idiomas: el panel la invalida al
      // cambiar las prioridades.
      next: { revalidate: 300, tags: [`campaign-${slug}`] },
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

type Params = Promise<{ lang: string; slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params
  const locale = resolveLocale(lang)
  const copy = EVENT_PAGE_COPY[locale]
  const campaign = await fetchCampaign(slug)

  if (!campaign) {
    return { title: copy.notFound, robots: { index: false, follow: false } }
  }

  const { title, description } = eventSeo(campaign, locale)
  const ogImage = ogImageUrl(campaign.name, copy.eyebrow)

  return {
    title,
    description,
    alternates: childAlternates("eventos", campaign.slug, locale),
    openGraph: { title: `${title} — Araguaney`, description, images: [ogImage] },
    twitter: { card: "summary_large_image", title: `${title} — Araguaney`, description, images: [ogImage] },
  }
}

export default async function EventPage({ params }: { params: Params }) {
  const { lang, slug } = await params
  const locale = resolveLocale(lang)
  const campaign = await fetchCampaign(slug)

  if (!campaign) notFound()

  const dict = await getDictionary(locale)
  const copy = EVENT_PAGE_COPY[locale]
  const categoryLabels = dict.dashboard.national.categories as Record<string, string>
  const numberFormat = new Intl.NumberFormat(LOCALE_TAGS[locale])
  const priorities = campaign.priorities ?? []

  const path = localizedChildPath("eventos", campaign.slug, locale)
  const { description, country } = eventSeo(campaign, locale)
  // Opcional en el tipo: un backend anterior a este campo no lo manda.
  const centerGroups = groupCampaignCenters(campaign.centers ?? [], locale)
  const registerHref = localizedPath("registrar-centro", locale)
  const guideHref = localizedPath("guias/que-se-puede-donar", locale)
  const structuredData: Schema[] = [
    breadcrumbSchema([
      { name: copy.crumbHome, path: localizedPath("", locale) },
      { name: campaign.name, path },
    ]),
  ]
  // Event needs a startDate to be valid — only emit it for dated campaigns.
  if (campaign.start_date) {
    structuredData.push(
      eventSchema({
        name: campaign.name,
        description,
        path,
        startDate: campaign.start_date,
        endDate: campaign.end_date,
        destinationCountry: campaign.destination_country,
      })
    )
  }

  const sectionTitle = { fontFamily: "var(--font-source-serif)", fontWeight: 600, margin: "0 0 4px" }

  return (
    <>
      <JsonLd data={structuredData} />
      <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <HomeNav dict={dict.nav} locale={locale} localeLinks={childLocaleLinks("eventos", campaign.slug)} />
      <div className="h-[56px] md:hidden" />

      {/* ── Hero ── */}
      <div className="px-5 md:px-[46px] pt-[26px] md:pt-[56px] pb-8 md:pb-10">
        <div className="max-w-[720px]">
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
            {copy.eyebrow}
          </div>

          <h1
            className="text-[26px] md:text-[38px] mb-3"
            style={{
              fontFamily: "var(--font-source-serif)",
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: "-0.3px",
              margin: "0 0 12px",
            }}
          >
            {campaign.name}
          </h1>

          {campaign.description && (
            <p
              className="text-[14.5px] md:text-[16px]"
              style={{ color: "#5C5347", lineHeight: 1.6, maxWidth: 560 }}
            >
              {campaign.description}
            </p>
          )}
        </div>
      </div>

      {/* ── Qué se necesita: se oculta si no hay prioridades ── */}
      <CampaignPrioritiesSection priorities={priorities} copy={copy} categoryLabels={categoryLabels} />

      {/* ── Lo que ya se reunió: inventario sellado, no una lista de compras ── */}
      <div className="px-5 md:px-[46px] py-8 md:py-10" style={{ background: "#fff", borderTop: "1px solid #EFE7D6" }}>
        <div className="max-w-2xl mx-auto w-full">
          <h2 className="text-[18px] md:text-[22px] mb-1" style={sectionTitle}>
            {copy.collectedTitle}
          </h2>
          <p className="text-sm text-zinc-500 mb-6">
            {priorities.length > 0 ? copy.collectedSubtitleWithPriorities : copy.collectedSubtitle}
          </p>

          {campaign.by_category.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
              {copy.collectedEmpty}
            </div>
          ) : (
            <div className="space-y-3">
              {campaign.by_category.map((row) => (
                <div
                  key={row.category}
                  className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl" aria-hidden>
                      {CATEGORY_EMOJI[row.category] ?? "📦"}
                    </span>
                    <div>
                      <p className="font-medium text-zinc-900">
                        {categoryLabels[row.category] ?? row.category}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {numberFormat.format(row.box_count)} {pluralWord(row.box_count, copy.boxes)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-zinc-900">{numberFormat.format(row.total_units)}</p>
                    <p className="text-xs text-zinc-500">{pluralWord(row.total_units, copy.units)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Dónde llevar tu donación: solo nombre, estado y país del centro ── */}
      <div className="px-5 md:px-[46px] py-8 md:py-10" style={{ borderTop: "1px solid #EFE7D6" }}>
        <div className="max-w-2xl mx-auto w-full">
          <h2 className="text-[18px] md:text-[22px] mb-1" style={sectionTitle}>
            {copy.whereTitle}
          </h2>
          <p className="text-[14.5px] mb-6" style={{ color: "#5C5347", lineHeight: 1.6 }}>
            {copy.whereBody}{" "}
            <Link href={guideHref} style={{ color: "#1F5E8C", fontWeight: 600 }}>
              {copy.whatCanBeDonated}
            </Link>
          </p>

          {centerGroups.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
              {copy.noCentersYet}{" "}
              <Link href={registerHref} style={{ color: "#1F5E8C", fontWeight: 600 }}>
                {copy.addYourCenter}
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {centerGroups.map((group) => (
                <div key={group.countryCode ?? "no-country"}>
                  {group.countryCode && (
                    <h3 className="text-[15px] font-semibold text-zinc-900 mb-2">
                      <span aria-hidden>{group.flag}</span> {group.countryName}
                    </h3>
                  )}
                  <div className="space-y-3">
                    {group.states.map((state) => (
                      <div
                        key={state.stateName ?? "no-state"}
                        className="rounded-xl border border-zinc-200 bg-white px-5 py-4"
                      >
                        {state.stateName && (
                          <p className="text-xs text-zinc-500 mb-1" style={{ letterSpacing: "0.04em" }}>
                            {state.stateName}
                          </p>
                        )}
                        <ul className="space-y-1">
                          {state.centers.map((name, i) => (
                            <li key={`${name}-${i}`} className="font-medium text-zinc-900">
                              {name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Qué donar: responde la búsqueda "qué donar a <país>" ── */}
      {country && (
        <div className="px-5 md:px-[46px] py-8 md:py-10" style={{ borderTop: "1px solid #EFE7D6" }}>
          <div className="max-w-2xl mx-auto w-full">
            <h2
              className="text-[18px] md:text-[22px]"
              style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, margin: "0 0 8px" }}
            >
              {copy.whatToDonateTitle(country)}
            </h2>
            <p className="text-[14.5px]" style={{ color: "#5C5347", lineHeight: 1.6, margin: "0 0 10px" }}>
              {copy.whatToDonateBody}
            </p>
            <Link href={guideHref} style={{ color: "#1F5E8C", fontWeight: 600, fontSize: 14 }}>
              {copy.whatToDonateGuide}
            </Link>
          </div>
        </div>
      )}

      {/* ── CTA final + link cruzado ── */}
      <div className="px-5 md:px-[46px] py-10 md:py-12 text-center" style={{ borderTop: "1px solid #EFE7D6" }}>
        <Link
          href={registerHref}
          className="inline-flex items-center justify-center px-[26px] py-[14px] mb-4"
          style={{
            background: "#1F5E8C",
            color: "#fff",
            fontWeight: 600,
            fontSize: 15,
            borderRadius: 99,
            boxShadow: "0 12px 24px -10px rgba(31,94,140,.6)",
          }}
        >
          {copy.ctaAddCenter}
        </Link>
        <p className="text-[13.5px]" style={{ color: "#6E6557" }}>
          {copy.ctaHowItWorks}{" "}
          <Link href={localizedPath("ayuda-humanitaria", locale)} style={{ color: "#1F5E8C", fontWeight: 600 }}>
            {copy.ctaMeet}
          </Link>
        </p>
      </div>

      <HomeFooter dict={dict.footer} locale={locale} />
      </div>
    </>
  )
}
