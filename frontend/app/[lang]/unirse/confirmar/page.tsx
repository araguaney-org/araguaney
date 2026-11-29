import type { Metadata } from "next"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import ConfirmJoinRequest, { type ConfirmJoinLabels } from "@/components/ConfirmJoinRequest"
import { getDictionary } from "@/lib/i18n"
import { type Locale, localizedPath, resolveLocale } from "@/lib/routes"

const LABELS: Record<Locale, { metaTitle: string; labels: ConfirmJoinLabels }> = {
  es: {
    metaTitle: "Confirmar correo",
    labels: {
      loading: "Confirmando tu correo…",
      pendingTitle: "Correo confirmado",
      pendingBody:
        "Tu solicitud para unirte a {center} ya llegó a la coordinación del centro. Te avisaremos por correo cuando la aprueben; hasta entonces no necesitas hacer nada.",
      approvedTitle: "Ya formas parte de {center}",
      approvedBody: "Tu cuenta de voluntariado está lista. Inicia sesión con tu correo y la contraseña que elegiste.",
      invalidTitle: "Enlace no válido",
      invalidBody:
        "Este enlace ya se usó, venció o la invitación del centro dejó de estar activa. Si ya lo confirmaste, revisa tu correo.",
      errorTitle: "Algo salió mal",
      errorBody: "No pudimos confirmar tu correo en este momento. Intenta de nuevo más tarde.",
      loginCta: "Iniciar sesión",
    },
  },
  en: {
    metaTitle: "Confirm email",
    labels: {
      loading: "Confirming your email…",
      pendingTitle: "Email confirmed",
      pendingBody:
        "Your request to join {center} has reached the center's coordinators. We'll email you once they approve it; there's nothing else to do until then.",
      approvedTitle: "You're now part of {center}",
      approvedBody: "Your volunteer account is ready. Sign in with your email and the password you chose.",
      invalidTitle: "Invalid link",
      invalidBody:
        "This link was already used, has expired, or the center's invitation is no longer active. If you already confirmed, check your email.",
      errorTitle: "Something went wrong",
      errorBody: "We couldn't confirm your email right now. Please try again later.",
      loginCta: "Sign in",
    },
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const lang = resolveLocale((await params).lang)
  return {
    title: LABELS[lang].metaTitle,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  }
}

export default async function ConfirmJoinPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale }>
  searchParams: Promise<{ token?: string }>
}) {
  const { lang: locale } = await params
  const { token } = await searchParams
  const dict = await getDictionary(locale)

  return (
    <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <HomeNav dict={dict.nav} locale={locale} localeLinks={{ es: localizedPath("", "es"), en: localizedPath("", "en") }} />
      <div className="h-[56px] md:hidden" />
      <main className="flex-1 flex items-center justify-center px-5 py-16 md:py-24">
        <ConfirmJoinRequest token={token ?? null} labels={LABELS[locale].labels} />
      </main>
      <HomeFooter dict={dict.footer} locale={locale} />
    </div>
  )
}
