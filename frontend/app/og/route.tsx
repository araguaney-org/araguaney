import { ImageResponse } from "next/og"
import { truncateAtWord } from "@/lib/share-card"

// Dynamic Open Graph card: /og?title=...&eyebrow=...
// Renders a branded 1200x630 card with the page title so guides, the glossary
// and pillars each get their own share image instead of the plain logo.
// Text-only rendering of caller-supplied strings (length-capped) — no data
// fetch, no untrusted markup.

export const runtime = "nodejs"

const SIZE = { width: 1200, height: 630 }
const TITLE_MAX = 90
const EYEBROW_MAX = 32
const URGENT_MAX = 70
const URGENT_LABEL_MAX = 40
const DEST_MAX = 40

// Se recorta en palabra completa con "…": un título cortado a media palabra
// ("…de Mérida y T") es lo primero que se ve al compartir.
function clamp(value: string | null, max: number, fallback: string): string {
  if (!value) return fallback
  return truncateAtWord(value, max) || fallback
}

export function GET(request: Request): ImageResponse {
  const { searchParams } = new URL(request.url)
  const title = clamp(searchParams.get("title"), TITLE_MAX, "Software para centros de acopio y ayuda humanitaria")
  const eyebrow = clamp(searchParams.get("eyebrow"), EYEBROW_MAX, "Araguaney")
  // Tarjeta de campaña (opcional): qué urge y a dónde va la ayuda.
  const urgent = clamp(searchParams.get("urgent"), URGENT_MAX, "")
  const urgentLabel = clamp(searchParams.get("urgent_label"), URGENT_LABEL_MAX, "")
  const destination = clamp(searchParams.get("dest"), DEST_MAX, "")
  const isCampaignCard = Boolean(urgent || destination)

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FBF7EE",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 30, height: 3, background: "#906400" }} />
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 3,
              color: "#946A00",
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>
        </div>

        <div
          style={{
            fontSize: title.length > 55 ? 58 : 68,
            fontWeight: 700,
            color: "#2B2723",
            lineHeight: 1.08,
            display: "flex",
            maxWidth: 1000,
          }}
        >
          {title}
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24 }}>
          {isCampaignCard ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 820 }}>
              {destination && (
                <div style={{ display: "flex", fontSize: 26, fontWeight: 600, color: "#6E6557" }}>
                  {`→ ${destination}`}
                </div>
              )}
              {urgent && (
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
                  {urgentLabel && (
                    <div
                      style={{
                        display: "flex",
                        fontSize: 22,
                        fontWeight: 700,
                        color: "#9B2C1F",
                        background: "#FBE3DE",
                        borderRadius: 999,
                        padding: "8px 18px",
                      }}
                    >
                      {urgentLabel}
                    </div>
                  )}
                  <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: "#2B2723" }}>{urgent}</div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {["WHO", "IFRC/ICRC", "IOM", "UNSPSC", "GS1"].map((name) => (
                <div
                  key={name}
                  style={{
                    display: "flex",
                    fontSize: 22,
                    fontWeight: 600,
                    color: "#1F5E8C",
                    background: "#fff",
                    border: "1px solid #EEE6D4",
                    borderRadius: 999,
                    padding: "10px 22px",
                  }}
                >
                  {name}
                </div>
              ))}
            </div>
          )}
          {/* La marca siempre: sin ella, una campaña compartida no dice de dónde viene. */}
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: "#1F5E8C" }}>araguaney.org</div>
        </div>
      </div>
    ),
    {
      ...SIZE,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=86400, immutable",
      },
    },
  )
}
