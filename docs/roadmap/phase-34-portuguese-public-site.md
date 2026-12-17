# Fase 34 — Todo el sitio público en portugués

> La Fase 32 llevó el portugués de Brasil al panel y a las páginas que enlaza la
> app nativa, y la Fase 33 a todas las guías. El resto del sitio público (la
> home, cómo funciona, el centro de acopio, qué falta, los escenarios, nosotros,
> el glosario, las preguntas frecuentes, novedades, contacto y donar) seguía en
> español e inglés: quien llegaba desde una guía en portugués caía en una página
> en español al primer clic. Esta fase cierra ese hueco.

---

## Decisiones

1. **`SiteLocale` pasa a ser un alias de `Locale`.** El tipo existía para que el
   compilador avisara si una página de solo español e inglés recibía `pt`. Al
   ampliarlo, el mismo compilador marcó cada contenido que faltaba traducir, y
   esa lista fue el plan de trabajo. Se conserva el nombre para no reescribir
   cada firma.
2. **Cada ruta tiene slug en portugués.** Ninguna ruta pública queda sin `pt` en
   `ROUTE_SLUGS`, y una prueba lo fija. Los slugs se escriben en portugués de
   Brasil (`centro-de-coleta`, `necessidades`, `cenarios/enchentes`); cuando la
   palabra coincide con la española (`como-funciona`), se repite, porque un slug
   puede repetirse entre idiomas de la misma ruta, nunca entre rutas distintas.
3. **El build genera los tres idiomas.** Antes el portugués se generaba en la
   primera visita para no romper el build en páginas que no lo tenían. Ya no
   queda ninguna así.
4. **La home deja de tener secciones solo en español.** Las preguntas frecuentes
   (con su schema FAQPage) y las guías destacadas existen ahora en los tres
   idiomas; antes quien entraba en inglés no las veía.
5. **Los enlaces internos salen del mapa de rutas.** El menú, el pie, la home y
   las páginas enlazaban algunas rutas con la URL española escrita a mano, y en
   inglés o portugués llevaban a la versión en español. Ahora todas pasan por
   `localizedPath`, y el selector de idioma de cada página se arma con
   `localeLinksFor`, que ofrece los idiomas que la ruta tiene.
6. **Los correos de la donación hablan el idioma de quien dona.** Cada donación
   guarda el idioma de la página desde la que se anunció (`donations.locale`), y
   los cuatro correos a la persona donante (confirmación, QR listo, recepción y
   envío) salen en ese idioma, con los enlaces a la página correspondiente. Los
   textos viven en `backend/app/email_text.py` y no en las plantillas, para que
   una sola plantilla sirva a los tres idiomas. El backend se despliega antes que
   el frontend: el esquema rechaza campos desconocidos, así que el formulario no
   puede mandar el idioma hasta que el backend lo acepte.
7. **El vocabulario es el de las guías.** Centro de coleta, desabrigados, cesta
   básica, Defesa Civil, palete, caixa homogênea: el mismo portugués de Brasil
   de las Fases 32 y 33, para que el sitio no cambie de registro entre páginas.

---

## Tareas

| # | Tarea | Estado |
|---|-------|--------|
| 1 | Slugs `pt` para todas las rutas públicas | ✅ |
| 2 | `SiteLocale` incluye `pt`; el build pre-genera los tres idiomas | ✅ |
| 3 | Home: preguntas frecuentes y guías destacadas en los tres idiomas | ✅ |
| 4 | Menú y pie localizados (inicio, contacto, sin avisos de "em espanhol") | ✅ |
| 5 | Selector de idioma con portugués en todas las páginas (`localeLinksFor`) | ✅ |
| 6 | Portugués en centro de acopio, cómo funciona y alternativa a Excel | ✅ |
| 7 | Portugués en nosotros, glosario y preguntas frecuentes; datos estructurados en pt-BR | ✅ |
| 8 | Portugués en ayuda humanitaria, centro de acopio en México, contacto y novedades | ✅ |
| 9 | Portugués en qué falta (índice y categorías), escenarios y donar | ✅ |
| 10 | Plantilla CSV de donaciones en portugués | ✅ |
| 11 | Pruebas: toda ruta tiene portugués y ningún slug choca con otra ruta | ✅ |
| 13 | Backend: idioma de cada donación (migración 053) y correos de la donación en es/en/pt | ✅ |
| 14 | Frontend: el formulario manda el idioma y la página de gestión de la donación existe en es/en/pt | ✅ |
| 15 | La página de cada campaña en es/en/pt: `[lang]/eventos/[slug]`, tramo `eventos`/`events` en `ROUTE_SLUGS`, rutas con parámetro (`localizedChildPath`, `resolveChildSlug`) en el middleware, hreflang y canonical por idioma, selector de idioma, sitemap con un `<url>` por idioma; `/eventos/{slug}` sigue igual en español | ✅ |
| 12 | Medir en Search Console las impresiones de las páginas en portugués, alrededor del 2027-01-15 | ⏳ |
