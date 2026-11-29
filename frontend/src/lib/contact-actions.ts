"use server"

import { z } from "zod"
import { Resend } from "resend"
import { verifyTurnstile } from "@/lib/turnstile"
import { contactEmail } from "@/lib/seo"
import { type Locale, LOCALES, resolveLocale } from "@/lib/routes"

export type ContactType = "register_center" | "volunteer" | "other"

const schema = z.object({
  name: z.string().min(2).max(100),
  organization: z.string().min(2).max(150),
  email: z.string().email(),
  type: z.enum(["register_center", "volunteer", "other"]),
  message: z.string().min(10).max(2000),
  turnstileToken: z.string().min(1),
  locale: z.enum(LOCALES as [Locale, ...Locale[]]).default("es"),
})

export type ContactResult = { ok: true } | { ok: false; error: string }

// Lo que lee quien escribe: en el idioma de la página desde la que escribió.
const ERRORS: Record<Locale, { invalid: string; turnstile: string; unavailable: string; failed: string }> = {
  es: {
    invalid: "Datos inválidos. Revisa el formulario.",
    turnstile: "Verificación de seguridad fallida. Intenta de nuevo.",
    unavailable: "Servicio de correo no configurado.",
    failed: "Error al enviar el correo. Intenta más tarde.",
  },
  en: {
    invalid: "Invalid data. Please check the form.",
    turnstile: "Security check failed. Please try again.",
    unavailable: "Email service is not configured.",
    failed: "We could not send the message. Please try again later.",
  },
  pt: {
    invalid: "Dados inválidos. Revise o formulário.",
    turnstile: "A verificação de segurança falhou. Tente de novo.",
    unavailable: "O serviço de e-mail não está configurado.",
    failed: "Não conseguimos enviar a mensagem. Tente mais tarde.",
  },
}

// El correo interno lo lee el equipo, que opera en español.
const TYPE_LABEL: Record<ContactType, string> = {
  register_center: "Dar de alta un centro",
  volunteer: "Sumarme como voluntario",
  other: "Otra consulta",
}

const LANGUAGE_NAME: Record<Locale, string> = { es: "español", en: "inglés", pt: "portugués" }

export async function submitContact(formData: unknown): Promise<ContactResult> {
  const parsed = schema.safeParse(formData)
  if (!parsed.success) {
    const locale = resolveLocale((formData as { locale?: string } | null)?.locale)
    return { ok: false, error: ERRORS[locale].invalid }
  }

  const { name, organization, email, type, message, turnstileToken, locale } = parsed.data
  const errors = ERRORS[locale]

  const valid = await verifyTurnstile(turnstileToken)
  if (!valid) {
    return { ok: false, error: errors.turnstile }
  }

  // .trim() guards against a trailing newline in the env var value (same
  // class of paste artifact that broke the Turnstile sitekey).
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    return { ok: false, error: errors.unavailable }
  }

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from: `Araguaney <${contactEmail("contacto")}>`,
    to: [contactEmail("hola")],
    replyTo: email,
    subject: `[Contacto] ${TYPE_LABEL[type]} — ${organization}`,
    text: [
      `Nombre: ${name}`,
      `Organización: ${organization}`,
      `Correo: ${email}`,
      `Tipo: ${TYPE_LABEL[type]}`,
      // Para contestar en el idioma en que escribió.
      `Idioma: ${LANGUAGE_NAME[locale]}`,
      "",
      message,
    ].join("\n"),
  })

  if (error) {
    console.error("[contact-actions] Resend send failed:", error)
    return { ok: false, error: errors.failed }
  }

  return { ok: true }
}
