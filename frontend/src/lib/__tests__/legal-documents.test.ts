import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

import { acceptancePolicyEn } from "@/content/legal/acceptance-policy.en"
import { acceptancePolicyEs } from "@/content/legal/acceptance-policy.es"
import { donationTermsEn } from "@/content/legal/donation-terms.en"
import { donationTermsEs } from "@/content/legal/donation-terms.es"
import { privacyEn } from "@/content/legal/privacy.en"
import { privacyEs } from "@/content/legal/privacy.es"
import { termsEn } from "@/content/legal/terms.en"
import { termsEs } from "@/content/legal/terms.es"
import type { LegalBlock, LegalSection } from "@/content/legal/types"
import { CURRENT_TERMS_VERSION } from "@/lib/legal"

// Documentos legales publicados. Los de la Fase 20 se publicaron tras la
// revisión de un abogado (task 7); estas pruebas cuidan que, al editarlos, las
// dos versiones de idioma no se separen y que la versión que se muestra sea la
// misma que el backend registra al aceptar.

const FRONTEND = path.resolve(__dirname, "../../..")
const BACKEND_LEGAL = path.resolve(FRONTEND, "../backend/app/legal.py")

function shape(block: LegalBlock): string {
  return typeof block === "string" ? "p" : Object.keys(block)[0]
}

function sectionShape(sections: LegalSection[]): string[][] {
  return sections.map((s) => s.blocks.map(shape))
}

function backendConstant(name: string): string {
  const source = readFileSync(BACKEND_LEGAL, "utf8")
  const match = source.match(new RegExp(`^${name} = "([^"]+)"`, "m"))
  if (!match) throw new Error(`${name} not found in backend/app/legal.py`)
  return match[1]
}

describe("legal documents", () => {
  it.each([
    ["terms", termsEs.sections, termsEn.sections],
    ["donation terms", donationTermsEs.sections, donationTermsEn.sections],
    ["acceptance policy", acceptancePolicyEs.sections, acceptancePolicyEn.sections],
  ])("%s: Spanish and English have the same structure", (_, es, en) => {
    expect(sectionShape(en)).toEqual(sectionShape(es))
  })

  it("the donation terms keep the seven clauses of the spec, in order", () => {
    const headings = donationTermsEs.sections.map((s) => s.heading)
    expect(headings.slice(0, 7)).toEqual([
      "1. Transferencia pura e irrevocable",
      "2. Sin contraprestación ni beneficio",
      "3. Sin designación de destino",
      "4. Procedencia lícita",
      "5. Sin vínculo con quien recibe en destino",
      "6. Derecho de rechazo del centro",
      "7. Efectos fiscales",
    ])
  })

  it("the terms say right after the first section that Araguaney is not a party", () => {
    expect(termsEs.sections[1].heading).toBe("Araguaney no es parte de las donaciones")
    expect(termsEn.sections[1].heading).toBe("Araguaney is not a party to donations")
  })

  it("never publish a number next to the volume threshold", () => {
    const text = JSON.stringify([acceptancePolicyEs, acceptancePolicyEn])
    expect(text).not.toMatch(/\d+\s*(cajas|boxes|kg|kilos)/i)
  })

  it("no document is still marked as a draft", () => {
    const text = JSON.stringify([
      donationTermsEs, donationTermsEn, acceptancePolicyEs, acceptancePolicyEn, termsEs, termsEn,
    ])
    expect(text).not.toMatch(/borrador|draft|pendiente de revisi|pending legal review/i)
    expect(existsSync(path.join(FRONTEND, "src/content/legal/drafts"))).toBe(false)
  })

  it("the versions shown match the versions the backend records", () => {
    const terms = backendConstant("CURRENT_TERMS_VERSION")
    expect(CURRENT_TERMS_VERSION).toBe(terms)
    for (const doc of [termsEs, termsEn, privacyEs, privacyEn]) {
      expect(doc.version).toBe(terms)
    }
    const donation = backendConstant("CURRENT_DONATION_TERMS_VERSION")
    expect(donationTermsEs.version).toBe(donation)
    expect(donationTermsEn.version).toBe(donation)
  })
})
