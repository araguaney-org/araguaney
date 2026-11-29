"use server"

/* Entrada de voluntariado por el enlace o QR de un centro.
 *
 * Mismo patrón que el registro de centros: Turnstile se valida aquí, en el
 * servidor de Next, antes de llegar a la API, y el token de la invitación
 * viaja en el cuerpo de la petición, nunca en la URL de la API. */

import { z } from "zod"
import { apiFetch, ApiError } from "@/lib/api"
import { verifyTurnstile } from "@/lib/turnstile"
import { isLocale, type Locale } from "@/lib/routes"

export interface InvitePreview {
  center_name: string
  requires_approval: boolean
  expires_at: string
}

/** El centro detrás de un enlace, o `null` si el enlace no sirve. El backend no
 * distingue vencido, revocado o inventado, y esta página tampoco. */
export async function lookupInvite(token: string | undefined): Promise<InvitePreview | null> {
  const clean = token?.trim()
  if (!clean || clean.length < 16 || clean.length > 200) return null
  try {
    return await apiFetch<InvitePreview>("/v1/public/center-invites/lookup", {
      method: "POST",
      body: JSON.stringify({ token: clean }),
    })
  } catch {
    return null
  }
}

const joinSchema = z.object({
  token: z.string().trim().min(16).max(200),
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  accepted_terms_version: z.string().min(1).max(20),
  turnstileToken: z.string().min(1),
  locale: z.enum(["es", "en", "pt"]),
})

export type JoinResult = { ok: true } | { ok: false; error: string }

const MESSAGES: Record<string, Record<Locale, string>> = {
  ALREADY_REGISTERED: {
    es: "Este correo ya tiene una cuenta. Inicia sesión.",
    en: "This email already has an account. Please sign in.",
    pt: "Este e-mail já tem uma conta. Faça login.",
  },
  JOIN_REQUEST_PENDING: {
    es: "Ya hay una solicitud con este correo esperando la aprobación del centro.",
    en: "There is already a request with this email waiting for the center's approval.",
    pt: "Já existe uma solicitação com este e-mail aguardando a aprovação do centro.",
  },
  INVITE_NOT_FOUND: {
    es: "Este enlace ya no es válido. Pide uno nuevo al centro.",
    en: "This link is no longer valid. Ask the center for a new one.",
    pt: "Este link não é mais válido. Peça um novo ao centro.",
  },
  TERMS_VERSION_MISMATCH: {
    es: "Los términos se actualizaron. Recarga la página e intenta de nuevo.",
    en: "The terms were updated. Reload the page and try again.",
    pt: "Os termos foram atualizados. Recarregue a página e tente novamente.",
  },
  INVALID: {
    es: "Revisa los datos del formulario.",
    en: "Please check the form.",
    pt: "Revise os dados do formulário.",
  },
  TURNSTILE: {
    es: "Verificación de seguridad fallida. Intenta de nuevo.",
    en: "Security check failed. Please try again.",
    pt: "A verificação de segurança falhou. Tente novamente.",
  },
  GENERIC: {
    es: "No pudimos enviar tu solicitud. Intenta más tarde.",
    en: "We couldn't send your request. Please try again later.",
    pt: "Não foi possível enviar sua solicitação. Tente novamente mais tarde.",
  },
}

export async function submitJoinRequest(input: unknown): Promise<JoinResult> {
  const parsed = joinSchema.safeParse(input)
  const requested = typeof input === "object" && input !== null ? String((input as { locale?: unknown }).locale) : ""
  const fallbackLocale: Locale = isLocale(requested) ? requested : "es"
  if (!parsed.success) return { ok: false, error: MESSAGES.INVALID[fallbackLocale] }

  const { turnstileToken, locale, ...body } = parsed.data
  if (!(await verifyTurnstile(turnstileToken))) {
    return { ok: false, error: MESSAGES.TURNSTILE[locale] }
  }

  try {
    await apiFetch<{ status: string }>("/v1/public/center-invites/accept", {
      method: "POST",
      body: JSON.stringify({ ...body, email: body.email.toLowerCase() }),
    })
    return { ok: true }
  } catch (err) {
    if (err instanceof ApiError && err.code && MESSAGES[err.code]) {
      return { ok: false, error: MESSAGES[err.code][locale] }
    }
    if (err instanceof ApiError && err.status === 422) {
      return { ok: false, error: MESSAGES.INVALID[locale] }
    }
    return { ok: false, error: MESSAGES.GENERIC[locale] }
  }
}

export type ConfirmJoinResult =
  | { ok: true; status: "PENDING_REVIEW" | "APPROVED"; centerName: string }
  | { ok: false; code: "INVALID_TOKEN" | "WEAK_PASSWORD" | "ALREADY_REGISTERED" | "GENERIC" }

const passwordSchema = z
  .string()
  .min(8)
  .max(128)
  .regex(/[A-Za-z]/)
  .regex(/[0-9]/)

/** Confirma el correo y fija la contraseña en el mismo paso. La contraseña se
 * pide aquí y no en el formulario público: solo quien abrió el buzón llega a
 * esta página, así que nadie puede registrar el correo de otra persona con una
 * contraseña propia. */
export async function confirmJoinRequest(
  token: string | undefined,
  password: string,
): Promise<ConfirmJoinResult> {
  const clean = token?.trim()
  if (!clean || clean.length < 16) return { ok: false, code: "INVALID_TOKEN" }
  if (!passwordSchema.safeParse(password).success) return { ok: false, code: "WEAK_PASSWORD" }
  try {
    const res = await apiFetch<{ status: "PENDING_REVIEW" | "APPROVED"; center_name: string }>(
      "/v1/public/center-join-requests/confirm",
      { method: "POST", body: JSON.stringify({ token: clean, password }) },
    )
    return { ok: true, status: res.status, centerName: res.center_name }
  } catch (err) {
    if (err instanceof ApiError && err.code === "INVALID_TOKEN") return { ok: false, code: "INVALID_TOKEN" }
    if (err instanceof ApiError && (err.code === "ALREADY_REGISTERED" || err.code === "EMAIL_TAKEN")) {
      return { ok: false, code: "ALREADY_REGISTERED" }
    }
    if (err instanceof ApiError && err.status === 422) return { ok: false, code: "WEAK_PASSWORD" }
    return { ok: false, code: "GENERIC" }
  }
}
