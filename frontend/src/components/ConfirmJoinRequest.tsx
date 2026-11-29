"use client"

/* Confirmar el correo y elegir la contraseña son un solo paso.
 *
 * La contraseña se pide aquí, no en el formulario público: solo quien abrió el
 * buzón llega a esta página. Y la confirmación la dispara la persona con el
 * botón, nunca la carga de la página: los filtros de correo abren los enlaces
 * para revisarlos, y no pueden confirmar por nadie. */

import { useState } from "react"
import Link from "next/link"
import { confirmJoinRequest } from "@/lib/join-actions"

export interface ConfirmJoinLabels {
  formTitle: string
  formBody: string
  password: string
  passwordHint: string
  submit: string
  submitting: string
  weakPassword: string
  alreadyRegistered: string
  pendingTitle: string
  pendingBody: string
  approvedTitle: string
  approvedBody: string
  invalidTitle: string
  invalidBody: string
  errorTitle: string
  errorBody: string
  loginCta: string
}

type State =
  | { kind: "form"; error?: string }
  | { kind: "sending" }
  | { kind: "pending" | "approved"; center: string }
  | { kind: "invalid" | "error" }

const inputStyle: React.CSSProperties = {
  width: "100%",
  height: 46,
  background: "#FCFAF4",
  border: "1.5px solid #E6DCC8",
  borderRadius: 10,
  padding: "0 14px",
  fontSize: 14,
  color: "#2B2723",
  outline: "none",
}

export default function ConfirmJoinRequest({ token, labels: t }: { token: string | null; labels: ConfirmJoinLabels }) {
  const [state, setState] = useState<State>(token ? { kind: "form" } : { kind: "invalid" })

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const password = new FormData(e.currentTarget).get("password") as string
    setState({ kind: "sending" })
    const res = await confirmJoinRequest(token ?? undefined, password)
    if (res.ok) {
      setState({ kind: res.status === "APPROVED" ? "approved" : "pending", center: res.centerName })
    } else if (res.code === "WEAK_PASSWORD") {
      setState({ kind: "form", error: t.weakPassword })
    } else if (res.code === "ALREADY_REGISTERED") {
      setState({ kind: "form", error: t.alreadyRegistered })
    } else {
      setState({ kind: res.code === "INVALID_TOKEN" ? "invalid" : "error" })
    }
  }

  if (state.kind === "form" || state.kind === "sending") {
    const sending = state.kind === "sending"
    return (
      <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 420 }}>
        <h1 style={{ fontFamily: "var(--font-source-serif)", fontSize: 24, fontWeight: 600, color: "#2B2723", margin: "0 0 10px" }}>
          {t.formTitle}
        </h1>
        <p style={{ fontSize: 14.5, color: "#5C5347", lineHeight: 1.6, margin: "0 0 18px" }}>{t.formBody}</p>
        <label htmlFor="join-password" style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#52493D", marginBottom: 6 }}>
          {t.password}
        </label>
        <input
          id="join-password"
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          style={inputStyle}
        />
        <p style={{ fontSize: 12, color: "#8A8073", margin: "6px 0 16px" }}>{t.passwordHint}</p>
        {state.kind === "form" && state.error && (
          <p role="alert" style={{ fontSize: 13, color: "#C0392B", margin: "0 0 14px" }}>{state.error}</p>
        )}
        <button
          type="submit"
          disabled={sending}
          style={{ width: "100%", height: 48, borderRadius: 10, border: "none", background: "#1F5E8C", color: "#fff", fontSize: 15, fontWeight: 600, opacity: sending ? 0.6 : 1 }}
        >
          {sending ? t.submitting : t.submit}
        </button>
      </form>
    )
  }

  const fill = (s: string) => ("center" in state ? s.replace("{center}", state.center) : s)
  const content = {
    pending: { title: t.pendingTitle, body: t.pendingBody, tone: "#1A7A4A" },
    approved: { title: t.approvedTitle, body: t.approvedBody, tone: "#1A7A4A" },
    invalid: { title: t.invalidTitle, body: t.invalidBody, tone: "#C0392B" },
    error: { title: t.errorTitle, body: t.errorBody, tone: "#C0392B" },
  }[state.kind]

  return (
    <div className="text-center" style={{ maxWidth: 480 }}>
      <h1 style={{ fontFamily: "var(--font-source-serif)", fontSize: 24, fontWeight: 600, color: content.tone, margin: "0 0 12px" }}>
        {fill(content.title)}
      </h1>
      <p style={{ fontSize: 15, color: "#5C5347", lineHeight: 1.6, margin: 0 }}>{fill(content.body)}</p>
      {state.kind === "approved" && (
        <Link
          href="/login"
          style={{ display: "inline-block", marginTop: 22, padding: "12px 26px", borderRadius: 10, background: "#1F5E8C", color: "#fff", fontWeight: 600, fontSize: 14 }}
        >
          {t.loginCta}
        </Link>
      )}
    </div>
  )
}
