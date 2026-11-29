import type { Metadata } from "next"
import Link from "next/link"
import HomeNav from "@/components/HomeNav"
import HomeFooter from "@/components/HomeFooter"
import JoinCenterForm, { type JoinFormLabels } from "@/components/JoinCenterForm"
import { getDictionary } from "@/lib/i18n"
import { lookupInvite } from "@/lib/join-actions"
import { type Locale, localizedPath, resolveLocale } from "@/lib/routes"

const KEY = "unirse"

interface Content {
  metaTitle: string
  eyebrow: string
  h1: string
  leadApproval: string
  leadDirect: string
  invalidTitle: string
  invalidBody: string
  homeCta: string
  haveAccount: string
  loginCta: string
  form: JoinFormLabels
}

const CONTENT: Record<Locale, Content> = {
  es: {
    metaTitle: "Únete a un centro de acopio",
    eyebrow: "Voluntariado",
    h1: "Únete a {center}",
    leadApproval:
      "Crea tu cuenta de voluntariado. Te enviaremos un correo para confirmarlo y, después, la coordinación del centro aprobará tu entrada.",
    leadDirect:
      "Crea tu cuenta de voluntariado. Te enviaremos un correo para confirmarlo y, en cuanto lo confirmes, podrás iniciar sesión.",
    invalidTitle: "Este enlace no es válido",
    invalidBody:
      "El enlace no existe, venció o el centro lo desactivó. Pide uno nuevo a la coordinación del centro.",
    homeCta: "Ir al inicio",
    haveAccount: "¿Ya tienes cuenta?",
    loginCta: "Inicia sesión",
    form: {
      fullName: "Nombre completo",
      email: "Correo electrónico",
      termsPrefix: "Acepto los",
      termsLink: "Términos de uso",
      termsAnd: "y el",
      privacyLink: "Aviso de privacidad",
      submit: "Crear mi cuenta",
      submitting: "Enviando…",
      turnstileError: "Completa la verificación de seguridad.",
      successTitle: "Revisa tu correo",
      successBody:
        "Te enviamos un enlace para confirmar tu correo; ahí eliges tu contraseña. Si no lo ves en unos minutos, revisa la carpeta de spam.",
    },
  },
  en: {
    metaTitle: "Join a collection center",
    eyebrow: "Volunteering",
    h1: "Join {center}",
    leadApproval:
      "Create your volunteer account. We'll email you to confirm it, and then the center's coordinators will approve you.",
    leadDirect:
      "Create your volunteer account. We'll email you to confirm it, and as soon as you do, you can sign in.",
    invalidTitle: "This link is not valid",
    invalidBody:
      "The link doesn't exist, has expired, or the center turned it off. Ask the center's coordinators for a new one.",
    homeCta: "Go home",
    haveAccount: "Already have an account?",
    loginCta: "Sign in",
    form: {
      fullName: "Full name",
      email: "Email",
      termsPrefix: "I accept the",
      termsLink: "Terms of use",
      termsAnd: "and the",
      privacyLink: "Privacy notice",
      submit: "Create my account",
      submitting: "Sending…",
      turnstileError: "Please complete the security check.",
      successTitle: "Check your email",
      successBody:
        "We sent you a link to confirm your email; that's where you choose your password. If you don't see it in a few minutes, check your spam folder.",
    },
  },
  pt: {
    metaTitle: "Participe de um centro de coleta",
    eyebrow: "Voluntariado",
    h1: "Participe de {center}",
    leadApproval:
      "Crie sua conta de voluntariado. Enviaremos um e-mail para você confirmar e, depois, a coordenação do centro aprovará sua entrada.",
    leadDirect:
      "Crie sua conta de voluntariado. Enviaremos um e-mail para você confirmar e, assim que confirmar, poderá entrar.",
    invalidTitle: "Este link não é válido",
    invalidBody:
      "O link não existe, expirou ou o centro o desativou. Peça um novo à coordenação do centro.",
    homeCta: "Ir para o início",
    haveAccount: "Já tem conta?",
    loginCta: "Entrar",
    form: {
      fullName: "Nome completo",
      email: "E-mail",
      termsPrefix: "Aceito os",
      termsLink: "Termos de uso",
      termsAnd: "e o",
      privacyLink: "Aviso de privacidade",
      submit: "Criar minha conta",
      submitting: "Enviando…",
      turnstileError: "Conclua a verificação de segurança.",
      successTitle: "Verifique seu e-mail",
      successBody:
        "Enviamos um link para confirmar seu e-mail; é lá que você escolhe sua senha. Se não o encontrar em alguns minutos, verifique a pasta de spam.",
    },
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const lang = resolveLocale((await params).lang)
  // Sin alternates ni canónica: cada enlace es privado de un centro y no hay
  // nada que indexar. Tampoco se manda el Referer con el token a terceros.
  return {
    title: CONTENT[lang].metaTitle,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  }
}

export default async function JoinPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Locale }>
  searchParams: Promise<{ t?: string }>
}) {
  const { lang: locale } = await params
  const { t: token } = await searchParams
  const c = CONTENT[locale]
  const dict = await getDictionary(locale)
  const invite = await lookupInvite(token)
  const query = invite && token ? `?t=${encodeURIComponent(token.trim())}` : ""

  return (
    <div style={{ background: "#FBF7EE", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <HomeNav
        dict={dict.nav}
        locale={locale}
        localeLinks={{
          es: localizedPath(KEY, "es") + query,
          en: localizedPath(KEY, "en") + query,
          pt: localizedPath(KEY, "pt") + query,
        }}
      />
      <div className="h-[56px] md:hidden" />

      <main className="flex-1 flex flex-col items-center px-5 py-12 md:py-20">
        {invite && token ? (
          <>
            <div style={{ maxWidth: 460, width: "100%", marginBottom: 24 }}>
              <p style={{ fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: "#946A00", fontWeight: 700, margin: "0 0 10px" }}>
                {c.eyebrow}
              </p>
              <h1 style={{ fontFamily: "var(--font-source-serif)", fontSize: 32, fontWeight: 600, lineHeight: 1.15, margin: "0 0 12px", color: "#2B2723" }}>
                {c.h1.replace("{center}", invite.center_name)}
              </h1>
              <p style={{ fontSize: 15, lineHeight: 1.6, color: "#5C5347", margin: 0 }}>
                {invite.requires_approval ? c.leadApproval : c.leadDirect}
              </p>
            </div>
            <JoinCenterForm
              token={token.trim()}
              locale={locale}
              labels={c.form}
              termsHref={localizedPath("terminos", locale)}
              privacyHref={localizedPath("aviso-de-privacidad", locale)}
            />
            <p style={{ fontSize: 13, color: "#5C5347", marginTop: 20 }}>
              {c.haveAccount}{" "}
              <Link href="/login" style={{ color: "#8A6A16", textDecoration: "underline" }}>{c.loginCta}</Link>
            </p>
          </>
        ) : (
          <div className="text-center" style={{ maxWidth: 460 }}>
            <h1 style={{ fontFamily: "var(--font-source-serif)", fontSize: 26, fontWeight: 600, color: "#2B2723", margin: "0 0 12px" }}>
              {c.invalidTitle}
            </h1>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: "#5C5347", margin: "0 0 20px" }}>{c.invalidBody}</p>
            <Link href={localizedPath("", locale)} style={{ color: "#8A6A16", textDecoration: "underline", fontSize: 14 }}>
              {c.homeCta}
            </Link>
          </div>
        )}
      </main>

      <HomeFooter dict={dict.footer} locale={locale} />
    </div>
  )
}
