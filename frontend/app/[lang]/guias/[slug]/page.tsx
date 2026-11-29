import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { GuideArticle } from "@/components/GuideArticle"
import { GUIDE_DEFINITIONS, guideBySlug } from "@/content/guides/registry"
import { getDictionary } from "@/lib/i18n"
import { SITE_LOCALES, resolveLocale } from "@/lib/routes"
import { alternates, ogImageUrl } from "@/lib/seo"

/* Las guías escritas como datos (Fase 33). El middleware reescribe cualquier
 * slug localizado al español, así que `slug` llega siempre como el último
 * tramo de la clave: `/pt/guias/como-doar-medicamentos` aterriza aquí con
 * `como-donar-medicamentos`. Las siete guías que son carpeta propia ganan a
 * esta ruta porque un segmento estático tiene prioridad sobre uno dinámico. */

type Params = Promise<{ lang: string; slug: string }>

// Español e inglés se generan en el build, igual que el resto del sitio; el
// portugués se genera a la primera visita (ver `dynamicParams` en el layout).
export function generateStaticParams() {
  return SITE_LOCALES.flatMap((lang) =>
    GUIDE_DEFINITIONS.map((guide) => ({ lang, slug: guide.key.replace(/^guias\//, "") })),
  )
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params
  const guide = guideBySlug(slug)
  if (!guide) return {}
  const locale = resolveLocale(lang)
  const c = guide.content[locale]
  const eyebrow = { es: "Guía", en: "Guide", pt: "Guia" }[locale]
  const ogImage = ogImageUrl(c.title, eyebrow)
  const ogTitle = `${c.title} · Araguaney`
  return {
    title: c.title,
    description: c.description,
    alternates: alternates(guide.key, locale),
    openGraph: { title: ogTitle, description: c.description, images: [ogImage], type: "article" },
    twitter: { card: "summary_large_image", title: ogTitle, description: c.description, images: [ogImage] },
  }
}

export default async function GuidePage({ params }: { params: Params }) {
  const { lang, slug } = await params
  const guide = guideBySlug(slug)
  if (!guide) notFound()
  const locale = resolveLocale(lang)
  const dict = await getDictionary(locale)
  return <GuideArticle guide={guide} locale={locale} dict={dict} />
}
