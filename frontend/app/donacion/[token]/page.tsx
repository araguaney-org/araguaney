import type { Metadata } from "next"

import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import ManageDonation from "@/components/ManageDonation"
import { getManagedDonation } from "@/lib/donation-actions"
import { getDictionary } from "@/lib/i18n"
import { resolveLocale, type Locale } from "@/lib/routes"
import { contactEmail } from "@/lib/seo"

// Es un enlace privado que llega por correo: no se indexa ni se comparte.
export const metadata: Metadata = { robots: { index: false, follow: false } }

// Ruta fuera de /[lang]: el idioma llega en `?lang=`, que el correo de la
// donación agrega cuando no es español (ver backend/app/email.py). Sin él,
// español, como antes.
const EXPIRED: Record<Locale, { title: string; body: string }> = {
  es: {
    title: "Este enlace ya no sirve",
    body: "Los enlaces de gestión vencen a los 30 días, y dejan de funcionar en cuanto entregas la donación. Si necesitas algo, escríbenos a",
  },
  en: {
    title: "This link no longer works",
    body: "Management links expire after 30 days, and stop working as soon as you drop off the donation. If you need anything, write to us at",
  },
  pt: {
    title: "Este link não funciona mais",
    body: "Os links de gerenciamento vencem em 30 dias e deixam de funcionar assim que você entrega a doação. Se precisar de algo, escreva para",
  },
}

export default async function ManageDonationPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ lang?: string }>
}) {
  const { token } = await params
  const locale = resolveLocale((await searchParams).lang)
  const donation = await getManagedDonation(token)
  const dict = await getDictionary(locale)
  const expired = EXPIRED[locale]

  return (
    <>
      <HomeNav dict={dict.nav} locale={locale} localeLinks={{}} />
      {/* flex-1 + wrapper centrado: el <body> del layout raíz es min-h-full
          flex-col, así que un main que crece empuja el footer al fondo aunque el
          contenido sea corto (el enlace vencido, por ejemplo). */}
      <main className="flex flex-1 flex-col px-4 py-12">
        <div className="mx-auto w-full max-w-2xl">
          {donation === null ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center">
              <h1 className="font-serif text-2xl font-bold text-zinc-900">{expired.title}</h1>
              <p className="mt-3 text-sm text-zinc-600">
                {expired.body}{" "}
                <a className="text-amber-700 underline" href={`mailto:${contactEmail("hola")}`}>{contactEmail("hola")}</a>.
              </p>
            </div>
          ) : (
            <ManageDonation token={token} donation={donation} locale={locale} />
          )}
        </div>
      </main>
      <HomeFooter dict={dict.footer} locale={locale} />
    </>
  )
}
