import type { Metadata } from "next"
import LegalDoc from "@/components/legal/LegalDoc"
import type { LegalDoc as LegalDocData } from "@/content/legal/types"
import { getDictionary } from "@/lib/i18n"
import { alternates } from "@/lib/seo"
import { type Locale, localizedPath } from "@/lib/routes"
import { donationTermsEs } from "@/content/legal/donation-terms.es"
import { donationTermsEn } from "@/content/legal/donation-terms.en"
import { donationTermsPt } from "@/content/legal/donation-terms.pt"

// Términos de Donación en Especie (Fase 20). Los acepta quien dona, en /donar o
// en la captura en ventanilla; la versión aceptada queda registrada.
const KEY = "terminos-de-donacion"
const DOC: Record<Locale, LegalDocData> = { es: donationTermsEs, en: donationTermsEn, pt: donationTermsPt }
const META: Record<Locale, { title: string; description: string }> = {
  es: {
    title: "Términos de Donación en Especie",
    description:
      "Qué acepta quien dona en especie a un centro de acopio que usa Araguaney: transferencia irrevocable, sin contraprestación, sin designar quién recibe en destino y derecho de rechazo del centro.",
  },
  en: {
    title: "In-Kind Donation Terms",
    description:
      "What a donor accepts when giving in kind to a collection center that uses Araguaney: irrevocable transfer, no consideration, no designation of who receives at destination, and the center's right to refuse.",
  },
  pt: {
    title: "Termos de Doação em Espécie",
    description:
      "O que aceita quem doa em espécie a um centro de coleta que usa o Araguaney: transferência irrevogável, sem contrapartida, sem designar quem recebe no destino e direito de recusa do centro.",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>
}): Promise<Metadata> {
  const { lang } = await params
  return {
    title: META[lang].title,
    description: META[lang].description,
    alternates: alternates(KEY, lang),
  }
}

export default async function DonationTermsPage({
  params,
}: {
  params: Promise<{ lang: Locale }>
}) {
  const { lang } = await params
  const dict = await getDictionary(lang)
  return (
    <LegalDoc
      dict={dict}
      locale={lang}
      localeLinks={{
        es: localizedPath(KEY, "es"),
        en: localizedPath(KEY, "en"),
        pt: localizedPath(KEY, "pt"),
      }}
      doc={DOC[lang]}
    />
  )
}
