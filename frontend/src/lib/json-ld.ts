// JSON seguro para ir dentro de <script type="application/ld+json">.
//
// `JSON.stringify` deja `<`, `>` y `&` tal cual, así que un texto con
// `</script>` cierra el script y lo que sigue se ejecuta como HTML. El JSON-LD
// lleva textos que escriben personas (nombre y descripción de una campaña), así
// que se escapan siempre, aunque hoy el autor sea de confianza. U+2028 y U+2029
// se escapan porque algunos motores los tratan como fin de línea dentro de un
// script. El resultado sigue siendo JSON válido y se lee igual.
const UNSAFE = /[<>&\u2028\u2029]/g

const ESCAPES: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(UNSAFE, (char) => ESCAPES[char])
}
