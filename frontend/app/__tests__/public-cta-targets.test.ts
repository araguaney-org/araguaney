import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

// Quien llega a una página pública y pulsa "Empezar" o "Sumar un centro"
// todavía no tiene cuenta: mandarlo a /login lo deja en un formulario que no
// le sirve. Esos botones van a /registrar-centro. Solo estos archivos pueden
// enlazar a /login, porque ahí el enlace dice "Iniciar sesión" o es el regreso
// de un flujo de contraseña.
const LOGIN_LINKS_ALLOWED = new Set([
  "app/[lang]/page.tsx",
  "app/[lang]/unirse/page.tsx",
  "app/forgot-password/page.tsx",
  "app/reset-password/page.tsx",
  "src/components/ConfirmJoinRequest.tsx",
  "src/components/HomeNav.tsx",
])

const ROOT = join(__dirname, "..", "..")

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === "node_modules" || name === "__tests__" || name.startsWith(".")) return []
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(name) ? [path] : []
  })
}

describe("public calls to action", () => {
  it("only sign-in links point to /login", () => {
    const offenders = [...sourceFiles(join(ROOT, "app")), ...sourceFiles(join(ROOT, "src"))]
      .filter((path) => readFileSync(path, "utf8").includes('href="/login"'))
      .map((path) => relative(ROOT, path))
      .filter((path) => !LOGIN_LINKS_ALLOWED.has(path))
    expect(offenders).toEqual([])
  })
})
