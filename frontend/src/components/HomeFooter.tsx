import Image from "next/image"
import Link from "next/link"
import { footerGuideLinks, footerResourceLinks } from "@/lib/footer-links"
import type { Dictionary, Locale } from "@/lib/i18n"
import { localizedPath, resolveLocale } from "@/lib/routes"
import { SOURCE_REPO_URL } from "@/lib/seo"

const LOGO =
  "https://res.cloudinary.com/dtvdqlxtd/image/upload/v1782794310/image_degkq9.png"

// Legal routes are fixed-language pages, so link to the counterpart that
// matches the footer's language.
const LEGAL_LINKS: Record<Locale, { privacy: string; terms: string }> = {
  es: { privacy: "/aviso-de-privacidad", terms: "/terminos" },
  en: { privacy: "/privacy", terms: "/terms" },
  pt: { privacy: "/pt/privacidade", terms: "/pt/termos" },
}

interface Props {
  dict: Dictionary["footer"]
  locale?: Locale
}

const LINK_STYLE = { fontSize: 12.5, color: "#E9E2D5", fontWeight: 600 } as const

export default function HomeFooter({ dict, locale = "es" }: Props) {
  // El idioma llega del segmento de la URL y no siempre es uno válido.
  const legal = LEGAL_LINKS[resolveLocale(locale)]

  const links: readonly { href: string; label: string; external?: boolean }[] = [
    {
      href: localizedPath("nosotros", locale),
      label: { es: "Nosotros", en: "About", pt: "Sobre nós (em espanhol)" }[resolveLocale(locale)],
    },
    {
      href: localizedPath("preguntas-frecuentes", locale),
      label: { es: "Preguntas frecuentes", en: "FAQ", pt: "Perguntas frequentes (em espanhol)" }[resolveLocale(locale)],
    },
    {
      href: localizedPath("novedades", locale),
      label: { es: "Novedades", en: "What's new", pt: "Novidades (em espanhol)" }[resolveLocale(locale)],
    },
    { href: legal.privacy, label: dict.privacyLink },
    { href: legal.terms, label: dict.termsLink },
    { href: SOURCE_REPO_URL, label: "GitHub", external: true },
  ]

  return (
    <footer
      className="px-5 md:px-[46px] py-6 md:py-10 flex items-start md:items-center justify-between gap-4 flex-wrap"
      style={{ background: "#2B2723", color: "#E9E2D5" }}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex items-center justify-center overflow-hidden flex-none"
          style={{ width: 38, height: 38, borderRadius: "50%", background: "#fff" }}
        >
          <Image src={LOGO} alt="" width={34} height={34} className="object-contain" />
        </span>
        <div>
          <div
            style={{
              fontFamily: "var(--font-source-serif)",
              fontSize: 18,
              fontWeight: 600,
              color: "#fff",
            }}
          >
            Araguaney
          </div>
          <div className="hidden md:block" style={{ fontSize: 12, color: "#A89E8C", marginTop: 2 }}>
            {dict.tagline}
          </div>
        </div>
      </div>

      {/* min-w-0 + max-w-full keep this column inside the viewport on mobile:
          the links row below grows with every new footer link, and without the
          cap it pushed the document past 390px (horizontal overflow → the
          browser zooms the whole page out). */}
      <div className="flex flex-col gap-2 md:items-end min-w-0 max-w-full">
        {/* Páginas de contenido, ver src/lib/footer-links.ts. Va en su propia
            fila y siempre puede partirse en varias líneas: la de abajo no se
            parte en escritorio y no admite más enlaces sin desbordar. */}
        <nav
          aria-label={{ es: "Recursos", en: "Resources", pt: "Recursos" }[resolveLocale(locale)]}
          className="flex flex-wrap items-center gap-x-4 gap-y-2 md:justify-end"
        >
          {footerResourceLinks(locale).map((link) => (
            <Link key={link.href} href={link.href} style={LINK_STYLE}>
              {link.label}
            </Link>
          ))}
        </nav>
        {/* Guías destacadas, en el idioma en que se navega. */}
        <nav
          aria-label={{ es: "Guías", en: "Guides", pt: "Guias" }[resolveLocale(locale)]}
          className="flex flex-wrap items-center gap-x-4 gap-y-2 md:justify-end"
        >
          <span style={{ fontSize: 11, color: "#A89E8C", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 700 }}>
            {{ es: "Guías", en: "Guides", pt: "Guias" }[resolveLocale(locale)]}
          </span>
          {footerGuideLinks(locale).map((link) => (
            <Link key={link.href} href={link.href} style={{ ...LINK_STYLE, fontWeight: 500 }}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div
          className="md:max-w-[420px]"
          style={{ fontSize: 12, color: "#A89E8C", lineHeight: 1.55 }}
        >
          {dict.privacy}
        </div>
        <div className="flex flex-wrap md:flex-nowrap items-center gap-x-4 gap-y-2 md:justify-end">
          {links.map((link, i) => (
            <span key={link.href} className="flex items-center gap-4">
              {link.external ? (
                <a href={link.href} target="_blank" rel="noopener noreferrer" style={LINK_STYLE}>
                  {link.label}
                </a>
              ) : (
                <Link href={link.href} style={LINK_STYLE}>
                  {link.label}
                </Link>
              )}
              {/* Separators only where the row stays on one line (md+): when it
                  wraps they end up dangling at the end of a line. */}
              {i < links.length - 1 && (
                <span className="hidden md:inline" style={{ color: "#5C5347" }} aria-hidden>
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </footer>
  )
}
