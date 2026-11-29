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
      formTitle: "Elige tu contraseña",
      formBody: "Con esto confirmas tu correo. Usarás esta contraseña para iniciar sesión.",
      password: "Contraseña",
      passwordHint: "Al menos 8 caracteres, con letras y números.",
      submit: "Confirmar",
      submitting: "Confirmando…",
      weakPassword: "La contraseña necesita al menos 8 caracteres, con letras y números.",
      alreadyRegistered: "Este correo ya tiene una cuenta. Inicia sesión con ella.",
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
      formTitle: "Choose your password",
      formBody: "This confirms your email. You'll use this password to sign in.",
      password: "Password",
      passwordHint: "At least 8 characters, with letters and numbers.",
      submit: "Confirm",
      submitting: "Confirming…",
      weakPassword: "The password needs at least 8 characters, with letters and numbers.",
      alreadyRegistered: "This email already has an account. Please sign in with it.",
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
  pt: {
    metaTitle: "Confirmar e-mail",
    labels: {
      formTitle: "Escolha sua senha",
      formBody: "Com isso você confirma seu e-mail. Você usará esta senha para entrar.",
      password: "Senha",
      passwordHint: "Pelo menos 8 caracteres, com letras e números.",
      submit: "Confirmar",
      submitting: "Confirmando…",
      weakPassword: "A senha precisa ter pelo menos 8 caracteres, com letras e números.",
      alreadyRegistered: "Este e-mail já tem uma conta. Entre com ela.",
      pendingTitle: "E-mail confirmado",
      pendingBody:
        "Sua solicitação para participar de {center} chegou à coordenação do centro. Avisaremos por e-mail quando for aprovada; até lá, você não precisa fazer nada.",
      approvedTitle: "Agora você faz parte de {center}",
      approvedBody: "Sua conta de voluntariado está pronta. Entre com seu e-mail e a senha que você escolheu.",
      invalidTitle: "Link inválido",
      invalidBody:
        "Este link já foi usado, expirou ou o convite do centro deixou de estar ativo. Se você já confirmou, verifique seu e-mail.",
      errorTitle: "Algo deu errado",
      errorBody: "Não foi possível confirmar seu e-mail agora. Tente novamente mais tarde.",
      loginCta: "Entrar",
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
