import { localizedPath, type Locale } from "@/lib/routes"

/* Enlaces al documento completo junto a cada casilla de aceptación de los
 * Términos de Donación (Fase 20): la de /donar y la de la captura en ventanilla.
 *
 * Abren en otra pestaña a propósito. Quien está a media captura o a media
 * donación no debe perder lo que lleva escrito por ir a leer los términos. */

const COPY: Record<Locale, { before: string; terms: string; and: string; policy: string }> = {
  es: {
    before: "Lee los ",
    terms: "Términos de Donación",
    and: " y la ",
    policy: "Política de Aceptación de Donaciones",
  },
  en: {
    before: "Read the ",
    terms: "Donation Terms",
    and: " and the ",
    policy: "Donation Acceptance Policy",
  },
  pt: {
    before: "Leia os ",
    terms: "Termos de Doação",
    and: " e a ",
    policy: "Política de Aceitação de Doações",
  },
}

interface Props {
  locale: Locale
  className?: string
}

export default function DonationTermsLinks({ locale, className }: Props) {
  const t = COPY[locale]
  const link = "underline underline-offset-2 hover:no-underline"
  return (
    <span className={className}>
      {t.before}
      <a
        href={localizedPath("terminos-de-donacion", locale)}
        target="_blank"
        rel="noopener"
        className={link}
      >
        {t.terms}
      </a>
      {t.and}
      <a
        href={localizedPath("politica-de-aceptacion", locale)}
        target="_blank"
        rel="noopener"
        className={link}
      >
        {t.policy}
      </a>
      .
    </span>
  )
}
