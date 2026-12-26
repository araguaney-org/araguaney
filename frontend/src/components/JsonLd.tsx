import { serializeJsonLd } from "@/lib/json-ld"
import type { Schema } from "@/lib/structured-data"

interface JsonLdProps {
  data: Schema | Schema[]
}

// Renders schema.org JSON-LD in a script tag. Centralizes the
// dangerouslySetInnerHTML so pages just pass builder output, and escapes it
// (src/lib/json-ld.ts) because campaign names and descriptions end up here.
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
