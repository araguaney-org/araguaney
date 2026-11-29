import { notFound } from "next/navigation"
import { SITE_LOCALES, isLocale } from "@/lib/routes"

// <html lang> is set by the root layout from the x-locale header the middleware
// injects — this nested layout must NOT emit another <html>.
//
// Se pre-generan solo los idiomas del sitio completo (es, en). El portugués
// existe en unas pocas páginas (ver `SiteLocale` en `@/lib/routes`): esas se
// generan al pedirlas, y el middleware nunca deja llegar aquí una página en un
// idioma que no tiene, porque la redirige a su versión en español. Prerenderizar
// `pt` para todo el árbol rompería el build en cada página que no lo tiene.
export const dynamicParams = true

export function generateStaticParams() {
  return SITE_LOCALES.map((lang) => ({ lang }))
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  return <>{children}</>
}
