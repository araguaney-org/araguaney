import { notFound } from "next/navigation"
import { SITE_LOCALES, isLocale } from "@/lib/routes"

// <html lang> is set by the root layout from the x-locale header the middleware
// injects — this nested layout must NOT emit another <html>.
//
// Se pre-generan los tres idiomas del sitio (es, en, pt). `dynamicParams`
// sigue activo para las páginas que se generan al pedirlas; un idioma que una
// ruta no tenga nunca llega aquí, porque el middleware lo redirige a la versión
// en español.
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
