import { afterEach, describe, expect, it, vi } from "vitest"

import { apiFetch } from "@/lib/api"

/* Quitar un código de barras o un alias del catálogo responde 204 sin cuerpo.
 * apiFetch intentaba leerlo como JSON, lanzaba, y la acción mostraba un error
 * aunque el borrado ya se hubiera hecho. */

afterEach(() => {
  vi.unstubAllGlobals()
})

function stubFetch(response: Response) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response))
}

describe("apiFetch with an empty success response", () => {
  it("resolves a 204 without reading a body", async () => {
    stubFetch(new Response(null, { status: 204 }))
    await expect(apiFetch("/v1/product-types/p/gtins/g", { method: "DELETE" })).resolves.toBeUndefined()
  })

  it("still parses a JSON body on 200", async () => {
    stubFetch(new Response(JSON.stringify({ ok: true }), { status: 200 }))
    await expect(apiFetch<{ ok: boolean }>("/v1/anything")).resolves.toEqual({ ok: true })
  })

  it("still throws on an error status", async () => {
    stubFetch(new Response(JSON.stringify({ detail: { code: "NOT_FOUND", message: "No existe" } }), { status: 404 }))
    await expect(apiFetch("/v1/anything")).rejects.toMatchObject({ status: 404, code: "NOT_FOUND" })
  })
})
