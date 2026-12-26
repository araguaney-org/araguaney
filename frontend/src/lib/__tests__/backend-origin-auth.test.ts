import { describe, expect, it, vi } from "vitest"
import { makeOriginAuthFetch, signedVisitorIpHeaders } from "../backend-origin-auth"

/* El interceptor añade X-Origin-Auth solo a las peticiones al origen del backend.
 * Es lo que deja pasar las llamadas server-to-server de Vercel cuando el backend
 * activa CLOUDFLARE_ONLY, sin exponer el secreto a nadie más ni tocar otros
 * destinos (Cloudinary, Open Food Facts, etc.). */

const BASE = "https://api.internal.railway"
const SECRET = "s3cr3t-de-prueba"

function spyFetch() {
  return vi.fn(
    async (_input: RequestInfo | URL, _init?: RequestInit) => new Response(null, { status: 200 }),
  )
}

describe("makeOriginAuthFetch", () => {
  it("adds the secret header on requests to the backend origin", async () => {
    const original = spyFetch()
    const wrapped = makeOriginAuthFetch(original, BASE, SECRET)

    await wrapped(`${BASE}/v1/boxes`, { headers: { Authorization: "Bearer x" } })

    const init = original.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("X-Origin-Auth")).toBe(SECRET)
    // No pisa lo que ya venía.
    expect(headers.get("Authorization")).toBe("Bearer x")
  })

  it("leaves requests to other hosts untouched", async () => {
    const original = spyFetch()
    const wrapped = makeOriginAuthFetch(original, BASE, SECRET)

    await wrapped("https://world.openfoodfacts.org/api/x")

    const init = (original.mock.calls[0][1] ?? {}) as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("X-Origin-Auth")).toBeNull()
  })

  it("works when no init is passed", async () => {
    const original = spyFetch()
    const wrapped = makeOriginAuthFetch(original, BASE, SECRET)

    await wrapped(`${BASE}/v1/health`)

    const init = original.mock.calls[0][1] as RequestInit
    expect(new Headers(init.headers).get("X-Origin-Auth")).toBe(SECRET)
  })
})

/* La IP del visitante viaja firmada en las escrituras (login, formularios). Sin
 * ella, el backend ve la IP de salida de Vercel para todos los visitantes y un
 * solo límite de peticiones los frena a todos a la vez. */
describe("makeOriginAuthFetch: visitor IP", () => {
  const INTERNAL = "secreto-interno-de-prueba"
  const visitorIp = async () => "201.141.10.20"

  it("signs the visitor IP on writes to the backend", async () => {
    const original = spyFetch()
    const wrapped = makeOriginAuthFetch(original, BASE, SECRET, {
      internalSecret: INTERNAL,
      clientIp: visitorIp,
    })

    await wrapped(`${BASE}/v1/auth/login`, { method: "POST" })

    const headers = new Headers((original.mock.calls[0][1] as RequestInit).headers)
    expect(headers.get("X-Client-IP")).toBe("201.141.10.20")
    expect(headers.get("X-Internal-Auth")).toBe(INTERNAL)
    expect(headers.get("X-Origin-Auth")).toBe(SECRET)
  })

  it("never reads the request on GET, so static pages stay static", async () => {
    const original = spyFetch()
    const clientIp = vi.fn(visitorIp)
    const wrapped = makeOriginAuthFetch(original, BASE, SECRET, {
      internalSecret: INTERNAL,
      clientIp,
    })

    await wrapped(`${BASE}/v1/public/priorities`)

    expect(clientIp).not.toHaveBeenCalled()
    const headers = new Headers((original.mock.calls[0][1] as RequestInit).headers)
    expect(headers.get("X-Client-IP")).toBeNull()
    expect(headers.get("X-Internal-Auth")).toBeNull()
  })

  it("still signs a write when the visitor IP is unknown", async () => {
    // El backend exige la firma en las escrituras públicas que mandan correo:
    // sin IP conocida la petición sigue viniendo del sitio.
    const original = spyFetch()
    const wrapped = makeOriginAuthFetch(original, BASE, SECRET, {
      internalSecret: INTERNAL,
      clientIp: async () => null,
    })

    await wrapped(`${BASE}/v1/public/donations`, { method: "POST" })

    const headers = new Headers((original.mock.calls[0][1] as RequestInit).headers)
    expect(headers.get("X-Client-IP")).toBeNull()
    expect(headers.get("X-Internal-Auth")).toBe(INTERNAL)
  })

  it("never sends the internal secret to other hosts", async () => {
    const original = spyFetch()
    const wrapped = makeOriginAuthFetch(original, BASE, SECRET, {
      internalSecret: INTERNAL,
      clientIp: visitorIp,
    })

    await wrapped("https://api.resend.com/emails", { method: "POST" })

    const headers = new Headers((original.mock.calls[0][1] as RequestInit | undefined)?.headers)
    expect(headers.get("X-Internal-Auth")).toBeNull()
    expect(headers.get("X-Client-IP")).toBeNull()
  })

  it("adds the visitor IP even without the Cloudflare secret", async () => {
    const original = spyFetch()
    const wrapped = makeOriginAuthFetch(original, BASE, "", {
      internalSecret: INTERNAL,
      clientIp: visitorIp,
    })

    await wrapped(`${BASE}/v1/auth/login`, { method: "POST" })

    const headers = new Headers((original.mock.calls[0][1] as RequestInit).headers)
    expect(headers.get("X-Origin-Auth")).toBeNull()
    expect(headers.get("X-Client-IP")).toBe("201.141.10.20")
  })
})

describe("signedVisitorIpHeaders", () => {
  it("signs the visitor IP that Vercel reports", () => {
    const incoming = new Headers({ "x-real-ip": "201.141.10.20" })
    expect(signedVisitorIpHeaders(incoming, "s")).toEqual({
      "X-Client-IP": "201.141.10.20",
      "X-Internal-Auth": "s",
    })
  })

  it("returns nothing without a secret or an IP", () => {
    expect(signedVisitorIpHeaders(new Headers({ "x-real-ip": "1.2.3.4" }), "")).toEqual({})
    expect(signedVisitorIpHeaders(new Headers(), "s")).toEqual({})
  })
})

describe("makeOriginAuthFetch: origin match", () => {
  it("does not send secrets to a host that only starts like the backend", async () => {
    const original = spyFetch()
    const wrapped = makeOriginAuthFetch(original, BASE, SECRET, {
      internalSecret: "interno",
      clientIp: async () => "201.141.10.20",
    })

    await wrapped(`${BASE}.otro-dominio.com/v1/auth/login`, { method: "POST" })

    const headers = new Headers((original.mock.calls[0][1] as RequestInit | undefined)?.headers)
    expect(headers.get("X-Origin-Auth")).toBeNull()
    expect(headers.get("X-Internal-Auth")).toBeNull()
  })
})
