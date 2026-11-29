"use client"

/* La confirmación corre en el navegador y no al renderizar en el servidor: los
 * filtros de correo abren los enlaces para revisarlos, y un GET que gastara el
 * token haría que el filtro confirmara en lugar de la persona. */

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { confirmJoinRequest } from "@/lib/join-actions"

export interface ConfirmJoinLabels {
  loading: string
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
  | { kind: "loading" }
  | { kind: "pending" | "approved"; center: string }
  | { kind: "invalid" | "error" }

export default function ConfirmJoinRequest({ token, labels: t }: { token: string | null; labels: ConfirmJoinLabels }) {
  const [state, setState] = useState<State>({ kind: "loading" })
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- efecto de navegador; el setState es parte de ese flujo
      setState({ kind: "invalid" })
      return
    }
    let active = true
    confirmJoinRequest(token).then((res) => {
      if (!active) return
      if (res.ok) setState({ kind: res.status === "APPROVED" ? "approved" : "pending", center: res.centerName })
      else setState({ kind: res.code === "INVALID_TOKEN" ? "invalid" : "error" })
    })
    return () => {
      active = false
    }
  }, [token])

  if (state.kind === "loading") {
    return <p style={{ fontSize: 15, color: "#5C5347" }}>{t.loading}</p>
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
