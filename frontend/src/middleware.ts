import { auth } from "@/auth"
import { NextResponse, type NextRequest } from "next/server"
import {
  type Locale,
  LOCALES,
  DEFAULT_LOCALE,
  isLocale,
  ROUTE_SLUGS,
  ROUTE_KEYS,
  resolveSlug,
  resolveChildSlug,
  canonicalSlug,
  localizedPath,
} from "@/lib/routes"

// The panel/studio are NOT in the public slug map (sub-3): they keep the same
// slug and only take a locale PREFIX (/en/dashboard/...). ES stays unprefixed.
const LOCALE_COOKIE = "locale"
const PANEL_PREFIX = /^\/(en|pt)(?=\/dashboard(?:\/|$)|\/studio(?:\/|$))/

// ── i18n: map public URLs onto the app/[lang] tree ────────────────────────────
// - default locale (es) is unprefixed; others are prefixed (/en/...).
// - slugs are translated per locale via ROUTE_SLUGS.
// - only migrated keys are handled; anything else returns null (falls through to
//   the flat page or the auth logic below).
function handleI18n(req: NextRequest): NextResponse | null {
  const { pathname } = req.nextUrl
  const segments = pathname.split("/").filter(Boolean)

  // Detect an explicit locale prefix.
  const hasPrefix = segments.length > 0 && isLocale(segments[0])
  const urlLocale: Locale = hasPrefix ? (segments[0] as Locale) : DEFAULT_LOCALE
  const slug = (hasPrefix ? segments.slice(1) : segments).join("/")

  // Canonical case: the slug matches the requested locale's slug for a route.
  const key = resolveSlug(urlLocale, slug)
  if (key !== null) {
    const canon = canonicalSlug(key)
    const target = canon ? `/${urlLocale}/${canon}` : `/${urlLocale}`
    // Clone nextUrl and change ONLY the pathname so the query string survives
    // (e.g. the ?token=… on /registrar-centro/confirmar). Building the target with
    // `new URL(target, req.url)` would drop the search params.
    const url = req.nextUrl.clone()
    url.pathname = target
    const res = NextResponse.rewrite(url)
    res.headers.set("x-locale", urlLocale)
    return res
  }

  // Hija de una ruta dinámica (/eventos/{slug}, /en/events/{slug}): se reescribe
  // al árbol [lang] con el tramo canónico y el parámetro intacto.
  const child = resolveChildSlug(urlLocale, slug)
  if (child !== null) {
    const url = req.nextUrl.clone()
    url.pathname = `/${urlLocale}/${canonicalSlug(child.key)}/${child.child}`
    const res = NextResponse.rewrite(url)
    res.headers.set("x-locale", urlLocale)
    return res
  }

  // El tramo de otro idioma (/events/x sin prefijo, /en/eventos/x): 308 a la
  // dirección canónica, igual que las rutas fijas de abajo.
  for (const l of LOCALES) {
    const other = l === urlLocale ? null : resolveChildSlug(l, slug)
    if (other !== null) {
      const targetLocale = hasPrefix ? urlLocale : l
      const dest = new URL(localizedPath(other.key, targetLocale), req.url)
      dest.pathname = `${dest.pathname}/${other.child}`
      dest.search = req.nextUrl.search
      return NextResponse.redirect(dest, 308)
    }
  }

  // A locale prefix on a page that doesn't exist in that language (e.g. /pt/guias
  // or /pt): send the person to the Spanish version instead of a 404.
  if (hasPrefix && slug === "") {
    const home = localizedPath("", urlLocale)
    if (home !== pathname) {
      const dest = new URL(home, req.url)
      dest.search = req.nextUrl.search
      return NextResponse.redirect(dest, 307)
    }
  }

  // Non-canonical: the slug exists but under a different locale/prefix →
  // 308-redirect to its canonical localized URL (honoring the prefix intent).
  for (const k of ROUTE_KEYS) {
    for (const l of LOCALES) {
      if (slug !== "" && ROUTE_SLUGS[k][l] === slug) {
        const targetLocale = hasPrefix ? urlLocale : l
        const dest = new URL(localizedPath(k, targetLocale), req.url)
        dest.search = req.nextUrl.search // carry ?token=… across the redirect too
        return NextResponse.redirect(dest, 308)
      }
    }
  }

  return null
}

const runAuth = auth((req) => {
  const session = req.auth
  // El access token se renueva solo con el refresh (callback jwt). La sesión se
  // trata como cerrada únicamente cuando el refresh falla —terminó de verdad—,
  // para botar a /login en vez de dejar un panel con un token muerto.
  const isExpired = !!session && session.error === "RefreshAccessTokenError"
  const isLoggedIn = !!session && !isExpired
  const centerRole = session?.centerRole ?? null
  const platformRole = session?.platformRole ?? null
  const { pathname } = req.nextUrl

  // Panel URL-locale (sub-3): strip an /en prefix that precedes a panel route so
  // the auth checks run against the physical path. The prefix is the source of
  // truth for the locale; a bare (unprefixed) path keeps the cookie-based locale.
  const panelMatch = pathname.match(PANEL_PREFIX)
  const hasPanelPrefix = panelMatch !== null
  const locale: Locale = panelMatch ? (panelMatch[1] as Locale) : DEFAULT_LOCALE
  const logical = hasPanelPrefix ? pathname.replace(PANEL_PREFIX, "") : pathname
  // Re-apply the current prefix to an in-panel redirect target so navigation
  // stays inside the same locale.
  const withPrefix = (p: string) =>
    hasPanelPrefix && (p.startsWith("/dashboard") || p.startsWith("/studio")) ? `/${locale}${p}` : p

  const isAuthPage = logical.startsWith("/login") || logical.startsWith("/register")
  const isDashboard = logical.startsWith("/dashboard")
  const isStudio = logical.startsWith("/studio")
  const isAdminOnly =
    logical.startsWith("/dashboard/centers") || logical.startsWith("/dashboard/admin")

  if ((isDashboard || isStudio) && !isLoggedIn) {
    const url = new URL("/login", req.url)
    if (isExpired) {
      // Surface a "your session expired" notice instead of a silent bounce.
      url.searchParams.set("expired", "1")
    } else {
      // Preserve the prefixed pathname so post-login returns to the EN URL.
      url.searchParams.set("callbackUrl", pathname)
    }
    return NextResponse.redirect(url)
  }
  if (isAuthPage && isLoggedIn) {
    // Landing honors the cookie so a returning EN user lands on /en/dashboard.
    const cookieLocale = req.cookies.get(LOCALE_COOKIE)?.value
    const landing = cookieLocale === "en" || cookieLocale === "pt" ? `/${cookieLocale}/dashboard` : "/dashboard"
    return NextResponse.redirect(new URL(landing, req.url))
  }
  if (isStudio && platformRole !== "superadmin") {
    return NextResponse.redirect(new URL(withPrefix("/dashboard"), req.url))
  }
  if (isAdminOnly && centerRole !== "national_admin") {
    return NextResponse.redirect(new URL(withPrefix("/dashboard"), req.url))
  }

  // Prefixed panel route: rewrite to the physical path, force EN for this render,
  // and sync the cookie so unprefixed in-panel links keep the same locale.
  let res: NextResponse
  if (hasPanelPrefix) {
    const url = req.nextUrl.clone()
    url.pathname = logical
    res = NextResponse.rewrite(url)
    res.headers.set("x-locale", locale)
    res.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365 })
  } else {
    res = NextResponse.next()
  }
  // Authenticated shells must never be restored from the browser's back/forward
  // cache — otherwise a user whose session expired could still see the old
  // dashboard by pressing "back". no-store disables bfcache for these routes,
  // forcing a fresh request that re-runs this auth check.
  if (isDashboard || isStudio) {
    res.headers.set("Cache-Control", "no-store, must-revalidate")
  }
  return res
})

/* La página de gestión de una donación vive fuera de /[lang]: el idioma llega
 * en `?lang=` desde el correo de la donación. Se pasa como `x-locale` para que
 * el layout raíz declare el mismo idioma que muestra la página. */
function handleManageDonationLocale(req: NextRequest): NextResponse | null {
  if (!req.nextUrl.pathname.startsWith("/donacion/")) return null
  const lang = req.nextUrl.searchParams.get("lang")
  if (!lang || !isLocale(lang)) return null
  const headers = new Headers(req.headers)
  headers.set("x-locale", lang)
  return NextResponse.next({ request: { headers } })
}

export default function middleware(req: NextRequest, ctx: unknown) {
  const manage = handleManageDonationLocale(req)
  if (manage) return manage
  const i18n = handleI18n(req)
  if (i18n) return i18n
  // Delegate to the NextAuth middleware for protected/auth routes.
  return (runAuth as unknown as (r: NextRequest, c: unknown) => Response)(req, ctx)
}

export const config = {
  // Auth routes + the migrated public i18n routes (and their EN/PT forms).
  // Extend the public list as more routes migrate (subs 2–4).
  matcher: [
    "/dashboard/:path*",
    "/studio/:path*",
    "/login",
    "/register",
    "/",
    "/centro-de-acopio",
    "/collection-center",
    "/registrar-centro",
    "/registrar-centro/:path*",
    "/donar",
    "/donar/:path*",
    "/donate",
    "/donate/:path*",
    "/register-center",
    "/register-center/:path*",
    "/unirse",
    "/unirse/:path*",
    "/join",
    "/join/:path*",
    "/ayuda-humanitaria",
    "/humanitarian-aid",
    "/alternativa-a-excel-para-donaciones",
    "/donation-spreadsheet-alternative",
    "/como-funciona",
    "/how-it-works",
    "/nosotros",
    "/about",
    "/centro-de-acopio-mexico",
    "/collection-center-mexico",
    "/preguntas-frecuentes",
    "/faq",
    "/novedades",
    "/whats-new",
    "/aviso-de-privacidad",
    "/privacy",
    "/terminos",
    "/terms",
    "/terminos-de-donacion",
    "/donation-terms",
    "/politica-de-aceptacion",
    "/donation-acceptance-policy",
    "/contacto",
    "/contact",
    "/guias",
    "/guias/:path*",
    "/guides",
    "/guides/:path*",
    "/glosario",
    "/glossary",
    "/necesidades",
    "/necesidades/:path*",
    "/needs",
    "/needs/:path*",
    "/escenarios/:path*",
    "/scenarios/:path*",
    // Página de una campaña: /eventos/{slug} (es y pt) y /events/{slug} (en).
    "/eventos/:path*",
    "/events/:path*",
    // Slugs en portugués sin el prefijo /pt: redirigen a su URL canónica.
    "/centro-de-coleta",
    "/centro-de-coleta-mexico",
    "/doar",
    "/doar/:path*",
    "/cadastrar-centro",
    "/cadastrar-centro/:path*",
    "/participar",
    "/participar/:path*",
    "/ajuda-humanitaria",
    "/alternativa-a-planilha-para-doacoes",
    "/sobre",
    "/perguntas-frequentes",
    "/novidades",
    "/privacidade",
    "/termos",
    "/termos-de-doacao",
    "/politica-de-aceitacao",
    "/contato",
    "/glossario",
    "/necessidades",
    "/necessidades/:path*",
    "/cenarios/:path*",
    "/en/:path*",
    "/pt/:path*",
    "/donacion/:path*",
  ],
}
