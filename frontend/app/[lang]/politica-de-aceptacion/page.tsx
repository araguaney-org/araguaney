import type { Metadata } from "next"
import LegalDoc from "@/components/legal/LegalDoc"
import type { LegalDoc as LegalDocData } from "@/content/legal/types"
import { getDictionary } from "@/lib/i18n"
import { alternates } from "@/lib/seo"
import { type Locale, localizedPath } from "@/lib/routes"
import { acceptancePolicyEs } from "@/content/legal/acceptance-policy.es"
import { acceptancePolicyEn } from "@/content/legal/acceptance-policy.en"
import { acceptancePolicyPt } from "@/content/legal/acceptance-policy.pt"

// Política de Aceptación de Donaciones (Fase 20): qué se pide a quien dona en
// cada caso, con controles proporcionales al riesgo.
const KEY = "politica-de-aceptacion"
const DOC: Record<Locale, LegalDocData> = { es: acceptancePolicyEs, en: acceptancePolicyEn, pt: acceptancePolicyPt }
const META: Record<Locale, { title: string; description: string }> = {
  es: {
    title: "Política de Aceptación de Donaciones",
    description:
      "Qué se pide a quien dona en especie a un centro de acopio que usa Araguaney: nada a una persona con volumen doméstico, identificación a empresas y a donaciones de volumen atípico.",
  },
  en: {
    title: "Donation Acceptance Policy",
    description:
      "What is asked of in-kind donors to a collection center that uses Araguaney: nothing from an individual at household volume, identification from companies and from donations of unusual volume.",
  },
  pt: {
    title: "Política de Aceitação de Doações",
    description:
      "O que se pede a quem doa em espécie a um centro de coleta que usa o Araguaney: nada a uma pessoa com volume doméstico, identificação a empresas e a doações de volume atípico.",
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

export default async function AcceptancePolicyPage({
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
