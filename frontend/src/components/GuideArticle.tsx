import Link from "next/link"
import type { CSSProperties } from "react"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import { JsonLd } from "@/components/JsonLd"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { FaqSection } from "@/components/FaqSection"
import type { Dictionary } from "@/lib/i18n"
import { CONTENT_DATES, authorByline, formatContentDate, updatedLabel } from "@/lib/content-dates"
import { type Locale, localizedPath, routeLocales } from "@/lib/routes"
import { articleSchema, breadcrumbSchema, faqSchema } from "@/lib/structured-data"
import { guideListing } from "@/content/guides/registry"
import type { GuideBlock, GuideCtaTarget, GuideDefinition } from "@/content/guides/types"

/* La plantilla de toda guía escrita como datos. Reproduce la maquetación de
 * las guías que son página propia, para que el lector no note cuál es cuál. */

const LABELS: Record<
  Locale,
  { eyebrow: string; home: string; guides: string; faq: string; sources: string; related: string; ctaLead: string }
> = {
  es: {
    eyebrow: "Guía",
    home: "Inicio",
    guides: "Guías",
    faq: "Preguntas frecuentes",
    sources: "Fuentes",
    related: "Sigue leyendo",
    ctaLead: "¿Qué hacemos ahora?",
  },
  en: {
    eyebrow: "Guide",
    home: "Home",
    guides: "Guides",
    faq: "Frequently asked questions",
    sources: "Sources",
    related: "Keep reading",
    ctaLead: "What's next?",
  },
  pt: {
    eyebrow: "Guia",
    home: "Início",
    guides: "Guias",
    faq: "Perguntas frequentes",
    sources: "Fontes",
    related: "Continue lendo",
    ctaLead: "E agora?",
  },
}

const CTA_LABELS: Record<GuideCtaTarget, Record<Locale, string>> = {
  necesidades: { es: "Ver qué se necesita hoy", en: "See what's needed today", pt: "Ver o que é necessário hoje" },
  "registrar-centro": {
    es: "Registrar un centro gratis",
    en: "Register a center for free",
    pt: "Cadastrar um centro grátis",
  },
  donar: { es: "Anunciar una donación", en: "Announce a donation", pt: "Anunciar uma doação" },
  "centro-de-acopio": {
    es: "Cómo funciona Araguaney en un centro",
    en: "How Araguaney works in a center",
    pt: "Como o Araguaney funciona em um centro",
  },
}

interface Props {
  guide: GuideDefinition
  locale: Locale
  dict: Dictionary
}

export function GuideArticle({ guide, locale, dict }: Props) {
  const c = guide.content[locale]
  const l = LABELS[locale]
  const path = localizedPath(guide.key, locale)
  const crumbs = [
    { name: l.home, path: localizedPath("", locale) },
    { name: l.guides, path: localizedPath("guias", locale) },
    { name: c.shortTitle, path },
  ]
  const dates = CONTENT_DATES[guide.key]
  const structuredData = [
    articleSchema({
      title: c.title,
      description: c.description,
      path,
      locale,
      datePublished: dates?.published,
      dateModified: dates?.modified,
    }),
    breadcrumbSchema(crumbs),
    faqSchema(c.faq),
  ]
  const localeLinks = Object.fromEntries(
    routeLocales(guide.key).map((other) => [other, localizedPath(guide.key, other)]),
  )
  const related = guide.related.flatMap((key) => {
    const listing = guideListing(key)
    return listing ? [{ href: localizedPath(key, locale), title: listing.shortTitle[locale] }] : []
  })
  const ctas = [guide.cta.primary, guide.cta.secondary].filter(
    (target): target is GuideCtaTarget => target !== undefined,
  )

  return (
    <>
      <JsonLd data={structuredData} />
      <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <HomeNav dict={dict.nav} locale={locale} localeLinks={localeLinks} />
        <div className="h-[56px] md:hidden" />

        <article className="px-5 md:px-[46px] pt-[26px] md:pt-[56px] pb-16 md:pb-20">
          <div className="max-w-[680px] mx-auto">
            <div className="mb-4">
              <Breadcrumbs items={crumbs} />
            </div>

            <div className="text-[10.5px] md:text-[12px] mb-3" style={eyebrowStyle}>
              <span style={{ width: 18, height: 1.5, background: "#906400", display: "inline-block" }} />
              {l.eyebrow}
            </div>

            <h1
              className="text-[28px] md:text-[38px]"
              style={{ fontFamily: "var(--font-source-serif)", fontWeight: 600, lineHeight: 1.15, margin: "0 0 20px" }}
            >
              {c.title}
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

            {c.sections.map((section) => (
              <section key={section.h2}>
                <h2 style={h2Style}>{section.h2}</h2>
                {section.blocks.map((block, i) => (
                  <Block key={i} block={block} />
                ))}
              </section>
            ))}

            <div className="mt-10 mb-10">
              <FaqSection items={c.faq} title={l.faq} />
            </div>

            {c.sources && c.sources.length > 0 && (
              <div className="mb-10">
                <h2 style={{ ...h2Style, fontSize: 17 }}>{l.sources}</h2>
                <ul style={{ paddingLeft: 20, margin: 0 }}>
                  {c.sources.map((source) => (
                    <li key={source.url} className="text-[13.5px] mb-1" style={{ color: "#5C5347" }}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer" style={{ color: "#1F5E8C" }}>
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {related.length > 0 && (
              <nav aria-label={l.related} className="mb-10">
                <h2 style={{ ...h2Style, fontSize: 17 }}>{l.related}</h2>
                <ul style={{ paddingLeft: 20, margin: 0 }}>
                  {related.map((item) => (
                    <li key={item.href} className="text-[14.5px] mb-1.5">
                      <Link href={item.href} style={{ color: "#1F5E8C", fontWeight: 600 }}>
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div
              className="p-6 md:p-8 text-center"
              style={{ border: "1px solid #EEE6D4", borderRadius: 14, background: "#fff" }}
            >
              <p className="text-[15px] mb-4" style={{ color: "#2B2723", fontWeight: 600 }}>
                {l.ctaLead}
              </p>
              <div className="flex flex-col md:flex-row gap-3 justify-center">
                {ctas.map((target, i) => (
                  <Link
                    key={target}
                    href={localizedPath(target, locale)}
                    className="inline-flex items-center justify-center px-5 py-2.5"
                    style={i === 0 ? primaryButton : secondaryButton}
                  >
                    {CTA_LABELS[target][locale]}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </article>

        <HomeFooter dict={dict.footer} locale={locale} />
      </div>
    </>
  )
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.kind) {
    case "p":
      return <p style={pStyle}>{block.text}</p>
    case "list": {
      const items = block.items.map((item) => (
        <li key={item} className="text-[14.5px] mb-2" style={{ color: "#5C5347", lineHeight: 1.6 }}>
          {item}
        </li>
      ))
      return block.ordered ? (
        <ol className="mb-6" style={{ paddingLeft: 22, listStyle: "decimal" }}>{items}</ol>
      ) : (
        <ul className="mb-6" style={{ paddingLeft: 20, listStyle: "disc" }}>{items}</ul>
      )
    }
    case "checklist":
      return (
        <ul
          className="mb-6 p-4 md:p-5"
          style={{ listStyle: "none", border: "1px solid #EEE6D4", borderRadius: 12, background: "#fff" }}
        >
          {block.items.map((item) => (
            <li key={item} className="flex gap-2.5 items-start text-[14.5px] mb-2" style={{ color: "#2B2723", lineHeight: 1.5 }}>
              <span
                aria-hidden
                className="flex-none mt-[3px]"
                style={{ width: 14, height: 14, border: "1.5px solid #906400", borderRadius: 3 }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )
    case "cards":
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          {block.items.map((card) => (
            <div
              key={card.title}
              className="flex gap-3 items-start p-4"
              style={{ border: "1px solid #EEE6D4", borderRadius: 12, background: "#fff" }}
            >
              <span className="text-[22px] flex-none leading-none mt-0.5" aria-hidden>
                {card.icon}
              </span>
              <div>
                <p className="text-[14px] font-semibold mb-1" style={{ color: "#2B2723" }}>{card.title}</p>
                <p className="text-[13px]" style={{ margin: 0, color: "#6E6557", lineHeight: 1.5 }}>{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )
    case "callout":
      return (
        <div
          className="mb-6 p-4"
          style={{
            borderLeft: `3px solid ${block.tone === "warn" ? "#B5562B" : "#1F5E8C"}`,
            background: block.tone === "warn" ? "#FBEEE6" : "#EAF1F7",
            borderRadius: 8,
          }}
        >
          {block.title && (
            <p className="text-[14px] font-semibold mb-1" style={{ color: "#2B2723" }}>{block.title}</p>
          )}
          <p className="text-[14px]" style={{ margin: 0, color: "#3F3A33", lineHeight: 1.6 }}>{block.text}</p>
        </div>
      )
    case "table":
      return (
        <div className="mb-6 overflow-x-auto" style={{ border: "1px solid #EEE6D4", borderRadius: 12, background: "#fff" }}>
          <table className="w-full text-[13.5px]" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {block.head.map((cell) => (
                  <th key={cell} className="text-left p-3" style={{ color: "#2B2723", borderBottom: "1px solid #EEE6D4" }}>
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) => (
                    <td key={i} className="p-3 align-top" style={{ color: "#5C5347", borderTop: r ? "1px solid #F3EDE0" : undefined }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}

const eyebrowStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "#946A00",
  fontWeight: 700,
}

const h2Style: CSSProperties = {
  fontFamily: "var(--font-source-serif)",
  fontWeight: 600,
  fontSize: 21,
  color: "#2B2723",
  margin: "32px 0 12px",
}

const pStyle: CSSProperties = {
  color: "#5C5347",
  lineHeight: 1.65,
  fontSize: 15,
  margin: "0 0 12px",
}

const primaryButton: CSSProperties = {
  background: "#1F5E8C",
  color: "#fff",
  fontWeight: 600,
  fontSize: 14,
  borderRadius: 99,
}

const secondaryButton: CSSProperties = {
  border: "1.5px solid #E6D4A6",
  color: "#2B2723",
  fontWeight: 600,
  fontSize: 14,
  borderRadius: 99,
}
