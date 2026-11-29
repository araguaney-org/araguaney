"use client"

import { useState } from "react"
import Turnstile from "react-turnstile"
import { submitJoinRequest } from "@/lib/join-actions"
import { CURRENT_TERMS_VERSION } from "@/lib/legal"
import type { Locale } from "@/lib/routes"

export interface JoinFormLabels {
  fullName: string
  email: string
  password: string
  passwordHint: string
  termsPrefix: string
  termsLink: string
  termsAnd: string
  privacyLink: string
  submit: string
  submitting: string
  turnstileError: string
  successTitle: string
  successBody: string
}

interface Props {
  token: string
  locale: Locale
  labels: JoinFormLabels
  termsHref: string
  privacyHref: string
}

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

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#52493D",
  marginBottom: 6,
}

export default function JoinCenterForm({ token, locale, labels: t, termsHref, privacyHref }: Props) {
  const [turnstile, setTurnstile] = useState<string | null>(null)
  const [turnstileKey, setTurnstileKey] = useState(0)
  const [accepted, setAccepted] = useState(false)
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState("")
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? ""

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!turnstile) {
      setErrorMsg(t.turnstileError)
      setStatus("error")
      return
    }
    const fd = new FormData(e.currentTarget)
    setStatus("sending")
    const result = await submitJoinRequest({
      token,
      full_name: fd.get("full_name") as string,
      email: fd.get("email") as string,
      password: fd.get("password") as string,
      accepted_terms_version: CURRENT_TERMS_VERSION,
      turnstileToken: turnstile,
      locale,
    })
    if (result.ok) {
      setStatus("done")
      return
    }
    setErrorMsg(result.error)
    setStatus("error")
    setTurnstile(null)
    setTurnstileKey((k) => k + 1)
  }

  if (status === "done") {
    return (
      <div className="text-center" style={{ maxWidth: 460 }}>
        <h2 style={{ fontFamily: "var(--font-source-serif)", fontSize: 22, fontWeight: 600, color: "#2B2723", margin: "0 0 10px" }}>
          {t.successTitle}
        </h2>
        <p style={{ fontSize: 14.5, color: "#5C5347", lineHeight: 1.6, margin: 0 }}>{t.successBody}</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 460 }}>
      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle} htmlFor="join-name">{t.fullName}</label>
        <input id="join-name" name="full_name" required minLength={2} maxLength={120} autoComplete="name" style={inputStyle} />
      </div>
      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle} htmlFor="join-email">{t.email}</label>
        <input id="join-email" name="email" type="email" required maxLength={254} autoComplete="email" style={inputStyle} />
      </div>
      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle} htmlFor="join-password">{t.password}</label>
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
        <p style={{ fontSize: 12, color: "#8A8073", margin: "6px 0 0" }}>{t.passwordHint}</p>
      </div>

      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: "#52493D", margin: "18px 0" }}>
        <input type="checkbox" required checked={accepted} onChange={(e) => setAccepted(e.target.checked)} style={{ marginTop: 3 }} />
        <span>
          {t.termsPrefix}{" "}
          <a href={termsHref} target="_blank" rel="noopener noreferrer" style={{ color: "#8A6A16", textDecoration: "underline" }}>
            {t.termsLink}
          </a>{" "}
          {t.termsAnd}{" "}
          <a href={privacyHref} target="_blank" rel="noopener noreferrer" style={{ color: "#8A6A16", textDecoration: "underline" }}>
            {t.privacyLink}
          </a>
        </span>
      </label>

      {siteKey && (
        <div style={{ marginBottom: 16 }}>
          <Turnstile key={turnstileKey} sitekey={siteKey} onVerify={setTurnstile} onExpire={() => setTurnstile(null)} />
        </div>
      )}

      {status === "error" && (
        <p role="alert" style={{ fontSize: 13, color: "#C0392B", margin: "0 0 14px" }}>{errorMsg}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending" || !accepted}
        style={{
          width: "100%",
          height: 48,
          borderRadius: 10,
          border: "none",
          background: "#1F5E8C",
          color: "#fff",
          fontSize: 15,
          fontWeight: 600,
          opacity: status === "sending" || !accepted ? 0.6 : 1,
          cursor: status === "sending" || !accepted ? "default" : "pointer",
        }}
      >
        {status === "sending" ? t.submitting : t.submit}
      </button>
    </form>
  )
}
