"use client"

import { useTransition } from "react"
import { usePathname, useRouter } from "next/navigation"
import { setLocale } from "@/lib/locale-actions"
import { LOCALES, type Locale } from "@/lib/routes"

const FLAGS: Record<Locale, { flag: string; label: string }> = {
  es: { flag: "🇲🇽", label: "Español" },
  en: { flag: "🇺🇸", label: "English" },
  pt: { flag: "🇧🇷", label: "Português" },
}

interface LanguageSwitcherProps {
  locale: Locale
  collapsed?: boolean
}

// Rewrite the locale prefix on the current panel path so the URL reflects the
// locale (shareable /en and /pt links). ES is unprefixed. setLocale() also
// persists the choice in the cookie so unprefixed in-panel links keep it.
export function panelPathFor(pathname: string, next: Locale): string {
  const stripped = pathname.replace(/^\/(en|pt)(?=\/|$)/, "") || "/"
  if (next === "es") return stripped
  return `/${next}${stripped === "/" ? "" : stripped}`
}

/* Tres idiomas ya no caben en un botón que alterna: es un selector. Va como
 * <select> nativo a propósito, porque en un teléfono abre el selector del
 * sistema y no hay menú propio que mantener. */
export function LanguageSwitcher({ locale, collapsed }: LanguageSwitcherProps) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const pathname = usePathname()

  function handleChange(next: Locale) {
    if (next === locale) return
    startTransition(async () => {
      await setLocale(next)
      router.push(panelPathFor(pathname, next))
    })
  }

  return (
    <label
      className={`relative flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs font-medium hover:bg-black/5 ${collapsed ? "justify-center" : ""}`}
      title={FLAGS[locale].label}
    >
      <span className="text-base leading-none" aria-hidden>{FLAGS[locale].flag}</span>
      <select
        value={locale}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value as Locale)}
        aria-label="Idioma / Language / Idioma"
        // Plegado, el selector cubre la bandera sin verse: tocarla lo abre.
        className={`${collapsed ? "absolute inset-0 cursor-pointer opacity-0" : ""} bg-transparent text-mut text-[11px] focus:outline-none disabled:opacity-50`}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {l.toUpperCase()} · {FLAGS[l].label}
          </option>
        ))}
      </select>
    </label>
  )
}
