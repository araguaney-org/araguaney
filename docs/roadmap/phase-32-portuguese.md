# Fase 32 — Portugués (pt-BR) donde lo necesita la app

> La app nativa ya habla portugués de Brasil. Las páginas web que enlaza
> (términos, privacidad, registro de centro, entrada por invitación) solo
> existían en español e inglés, así que quien leía en portugués terminaba en la
> versión en español. Esta fase lleva el portugués al panel completo y a esas
> páginas, y deja fuera, a propósito, las guías y las páginas de
> posicionamiento.
>
> **Actualización:** la [Fase 33](phase-33-trilingual-guides.md) llevó el
> portugués a todas las guías. Las páginas de posicionamiento siguen sin él.

---

## Decisiones

1. **Idiomas por ruta, no por sitio.** Hasta ahora "idioma" significaba lo mismo
   en todo el sitio. Con el portugués eso deja de ser cierto: cada ruta declara
   en qué idiomas existe dándole o no un slug `pt` en `ROUTE_SLUGS`. Las páginas
   que solo existen en español e inglés se tipan con `SiteLocale`, y el
   compilador avisa si alguna recibiera un idioma que no tiene.
2. **Una página sin portugués lleva a la española.** `/pt/guias` redirige a
   `/guias`, y los enlaces desde una página en portugués a una guía llevan a la
   guía que existe. El pie de página lo dice ("em espanhol") para que no sea
   una sorpresa.
3. **hreflang solo para lo que existe.** Anunciar una alternativa que redirige
   a otro idioma es decirle al buscador algo falso.
4. **Los textos legales en portugués son traducción de cortesía.** El texto que
   revisó el abogado es el español; cada documento en portugués lo dice al
   inicio y enlaza al original. La estructura (secciones, filas de tabla,
   listas) es idéntica a la española y una prueba lo vigila.
5. **Pre-generación solo de es/en.** El portugués se genera al pedirse; pre-
   generarlo para todo el árbol `[lang]` rompería el build en cada página que no
   lo tiene.
6. **Los correos siguen en español.** Fuera de alcance de esta fase.

## Tareas

| # | Tarea | Descripción | Prioridad | Estado |
|---|-------|-------------|-----------|--------|
| 1 | `Locale` con `pt` + `SiteLocale` | `routes.ts`: idiomas por ruta (`routeLocales`), respaldo al español en `localizedPath`, etiquetas BCP 47. | 🔴 | ✅ Done |
| 2 | Middleware | Prefijo `/pt` público y del panel; redirección de páginas sin portugués. | 🔴 | ✅ Done |
| 3 | Diccionario del panel `pt.json` | Mismas claves que `es.json` (prueba). Terminología de la app nativa: centro de coleta, caixa, lacrar, palete, remessa. | 🔴 | ✅ Done |
| 4 | Manuales del panel en pt | Los 24 manuales en `content/manuals/pt/`, misma estructura HTML que el español. | 🟠 | ✅ Done |
| 5 | Textos legales en pt | Términos, privacidad, términos de donación y política de aceptación, con aviso de traducción de cortesía. | 🔴 | ✅ Done |
| 6 | Páginas públicas en pt | Registro de centro (+confirmar), entrada por invitación (+confirmar), confirmación de donación. Brasil en la lista de países. | 🔴 | ✅ Done |
| 7 | Selectores de idioma | Panel: selector nativo de tres idiomas. Sitio: un control por cada idioma en que existe la página. | 🟠 | ✅ Done |
| 8 | hreflang y sitemap | Solo los idiomas en que existe cada ruta, `pt-BR`. `<html lang="pt-BR">`. | 🟡 | ✅ Done |
| 9 | Pruebas | Paridad de claves del diccionario, estructura legal es↔pt, manuales en tres idiomas, frontera de rutas con portugués. | 🟠 | ✅ Done |
| 10 | Avisar a la app | Rutas en portugués para que la app deje de mandar a las páginas en español. | 🟡 | ✅ Done |
