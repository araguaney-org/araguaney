/* Añade el header `X-Origin-Auth` a toda petición del servidor de Next hacia el
 * backend (Railway), en un solo punto.
 *
 * Cuando el backend activa `CLOUDFLARE_ONLY`, rechaza cualquier petición que no
 * traiga ese secreto. El tráfico del navegador pasa por Cloudflare, que inyecta
 * el header con una Transform Rule; pero las llamadas server-to-server de Vercel
 * (los ~54 route handlers y `apiFetch` en el servidor) van **directas** a
 * Railway, sin pasar por Cloudflare, así que tienen que añadir el secreto ellas
 * mismas. Sin esto, activar `CLOUDFLARE_ONLY` tumbaría todo el panel.
 *
 * Se hace en un interceptor único del `fetch` global, no editando cada handler,
 * a propósito: un control de seguridad que hay que recordar poner en cada sitio
 * se olvida en el handler número 55. El interceptor solo toca las peticiones cuyo
 * URL apunta al origen del backend (`API_URL`); cualquier otro fetch (Cloudinary,
 * Open Food Facts, RxNorm) queda intacto. Sin `CLOUDFLARE_SHARED_SECRET`
 * configurado, es un no-op: desplegarlo antes de tener el secreto no cambia nada.
 */

type FetchFn = typeof fetch

/* La IP del visitante, firmada.
 *
 * Estas llamadas salen de Vercel, así que el backend ve la IP de salida de
 * Vercel para todos los visitantes. Con eso, un solo límite de peticiones frenaba
 * a todos a la vez: alguien fallando el login a propósito, o un pico normal de
 * una campaña, bloqueaba el login y los formularios públicos de toda la web. El
 * interceptor manda la IP del visitante en `X-Client-IP`, firmada con
 * `INTERNAL_API_SECRET` (que solo conocen Vercel y Railway); el backend la ignora
 * si la firma no coincide (backend/app/utils/cloudflare.py).
 *
 * Solo en escrituras. Leer la petición (`headers()`) vuelve dinámica la ruta que
 * lo hace, y las páginas públicas se sirven estáticas y cacheadas; las escrituras
 * (login, formularios, server actions) nunca son estáticas. */
export interface VisitorIpOptions {
  internalSecret?: string
  clientIp?: () => Promise<string | null>
}

const READ_METHODS = new Set(["GET", "HEAD"])

function requestMethod(input: RequestInfo | URL, init?: RequestInit): string {
  return (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase()
}

function sameOrigin(url: string, base: string): boolean {
  try {
    return new URL(url).origin === new URL(base).origin
  } catch {
    return false
  }
}

/** Envuelve un `fetch` para inyectar `X-Origin-Auth` (y, en escrituras, la IP
 * firmada del visitante) en las peticiones al origen `base`. Exportado aparte del
 * install para poder probarlo sin tocar el `fetch` global. */
export function makeOriginAuthFetch(
  original: FetchFn,
  base: string,
  secret: string,
  visitor: VisitorIpOptions = {},
): FetchFn {
  return async (input, init) => {
    const url =
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url
    // Mismo origen exacto, no un prefijo: con `startsWith`, un host como
    // `api.ejemplo.org.otro.com` recibiría los secretos.
    if (!sameOrigin(url, base)) {
      return original(input, init)
    }
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    )
    if (secret) headers.set("X-Origin-Auth", secret)
    if (visitor.internalSecret && !READ_METHODS.has(requestMethod(input, init))) {
      // La firma va en toda escritura: el backend exige que las públicas que
      // mandan correo vengan del sitio, que verificó Turnstile antes de llamar.
      headers.set("X-Internal-Auth", visitor.internalSecret)
      const ip = visitor.clientIp ? await visitor.clientIp() : null
      if (ip) headers.set("X-Client-IP", ip)
    }
    return original(input, { ...init, headers })
  }
}

/** Encabezados con la IP firmada del visitante, para un handler que ya lee la
 * petición y llama al backend con GET (el interceptor no firma los GET). Vacío si
 * falta el secreto o la IP. */
export function signedVisitorIpHeaders(
  incoming: Headers,
  internalSecret: string | undefined = process.env.INTERNAL_API_SECRET,
): Record<string, string> {
  const ip = (incoming.get("x-real-ip") ?? incoming.get("x-forwarded-for")?.split(",")[0] ?? "").trim()
  if (!internalSecret || !ip) return {}
  return { "X-Client-IP": ip, "X-Internal-Auth": internalSecret }
}

/** IP del visitante de la petición en curso, según Vercel. Null fuera de una
 * petición (build, tareas) o si no viene. */
async function visitorIpFromRequest(): Promise<string | null> {
  try {
    const { headers } = await import("next/headers")
    const incoming = await headers()
    const ip =
      incoming.get("x-real-ip") ?? incoming.get("x-forwarded-for")?.split(",")[0] ?? null
    return ip?.trim() || null
  } catch {
    return null
  }
}

let installed = false

/** Instala el interceptor sobre `globalThis.fetch`. Idempotente. No-op si falta
 * la URL base del backend o los dos secretos; cada secreto activa solo lo suyo. */
export function installBackendOriginAuth(): void {
  if (installed) return
  const secret = process.env.CLOUDFLARE_SHARED_SECRET ?? ""
  const internalSecret = process.env.INTERNAL_API_SECRET ?? ""
  const base = process.env.API_URL
  if (!base || (!secret && !internalSecret)) return
  installed = true
  globalThis.fetch = makeOriginAuthFetch(globalThis.fetch, base, secret, {
    internalSecret,
    clientIp: visitorIpFromRequest,
  })
}
