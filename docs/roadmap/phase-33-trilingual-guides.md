# Fase 33 — Guías para donar y para abrir un centro, en tres idiomas

> Las siete guías existentes hablaban a quien ya opera un centro de acopio. Casi
> nadie busca eso: lo que se busca, y mucho más durante una emergencia, es qué
> necesitan los damnificados, qué lleva una despensa, qué medicamentos se pueden
> donar o qué llevar a un centro de acopio. Esta fase agrega trece guías
> escritas para esas búsquedas, y lleva todas las guías (las nuevas y las
> siete anteriores) a español, inglés y portugués.

---

## Decisiones

1. **Las palabras clave salen de búsquedas reales.** Se tomaron del autocompletado
   de Google en México y Venezuela, de Google Trends y de Search Console. El
   autocompletado confirma que una búsqueda existe, no su volumen. Se descartaron
   frases con mucho volumen pero otra intención: "qué donar" (casi todo es donación
   de sangre) y "centro de acopio" sin contexto (reciclaje, paquetería).
2. **Las guías se publican antes de la emergencia.** En Trends, casi todas estas
   búsquedas están cerca de cero hasta que ocurre un desastre, y entonces se
   multiplican. Una guía escrita durante la emergencia llega tarde a esa ola: tiene
   que estar indexada antes.
3. **Una guía es un archivo de datos, no una página.** Cada guía nueva vive en
   `frontend/src/content/guides/` como un objeto por idioma, y una sola plantilla
   (`GuideArticle`) la pinta desde la ruta dinámica `guias/[slug]`. Copiar
   cuatrocientas líneas de maquetación por guía y por idioma no escalaba. Las
   siete guías anteriores siguen siendo páginas propias: migrarlas no aporta nada
   al lector y arriesgaba su posición actual.
4. **El catálogo es la única lista.** El índice, el sitemap y `llms.txt` salen
   de `registry.ts`. Antes cada lista se mantenía a mano.
5. **El portugués llega a todas las guías.** La Fase 32 lo había dejado fuera a
   propósito. Brasil comparte frontera con Venezuela y vivió inundaciones grandes
   recientes, y las guías para donantes tienen ahí la misma utilidad que en México.
   El portugués es de Brasil, escrito con su vocabulario (desabrigados, cesta
   básica, Defesa Civil), no traducido palabra por palabra.
6. **El pie de página enlaza al índice, no a cada guía.** Una primera versión
   puso seis guías destacadas en el pie; se quitó porque recargaba un pie que
   aparece en todo el sitio. El pie lleva un solo enlace "Guías", en el idioma en
   que se navega, y el índice hace de directorio.
7. **Sin reglas legales ni aduanales de ningún país.** Las guías explican lo
   práctico (espacio, equipo, registro, empaque) y remiten a protección civil, a la
   autoridad local o a un despachante para lo demás, como pide la regla multi-país
   de `CLAUDE.md`.

---

## Tareas

| # | Tarea | Estado |
|---|-------|--------|
| 1 | Investigación de palabras clave (autocompletado MX/VE, Trends, Search Console) | ✅ |
| 2 | Modelo de datos de guía (`types.ts`) y plantilla `GuideArticle` | ✅ |
| 3 | Ruta dinámica `guias/[slug]` con metadatos, hreflang y datos estructurados | ✅ |
| 4 | Slugs en es/en/pt para las veinte guías y el índice | ✅ |
| 5 | Índice de guías desde el catálogo, agrupado por público, en tres idiomas | ✅ |
| 6 | Enlace del pie al índice de guías en el idioma de la página (sin lista de guías en el pie) | ✅ |
| 7 | Sitemap y `llms.txt` generados desde el catálogo | ✅ |
| 8 | Portugués en las siete guías existentes | ✅ |
| 9 | Guía: Qué es un centro de acopio y para qué sirve | ✅ |
| 10 | Guía: Qué necesitan los damnificados | ✅ |
| 11 | Guía: Despensa para damnificados | ✅ |
| 12 | Guía: Cómo donar medicamentos | ✅ |
| 13 | Guía: Qué donar a Venezuela | ✅ |
| 14 | Guía: Kit de higiene para damnificados | ✅ |
| 15 | Guía: Qué donar en una inundación | ✅ |
| 16 | Guía: Qué donar (y qué no) en un desastre natural | ✅ |
| 17 | Guía: Qué llevar a un centro de acopio | ✅ |
| 18 | Guía: Requisitos para abrir un centro de acopio | ✅ |
| 19 | Guía: Control de donaciones en Excel | ✅ |
| 20 | Guía: Voluntario en un centro de acopio | ✅ |
| 21 | Guía: Cómo ayudar después de un desastre | ✅ |
| 22 | Pruebas del catálogo: tres idiomas, misma estructura, sin texto vacío, fechas | ✅ |
| 23 | Medir en Search Console las impresiones de las guías nuevas, alrededor del 2027-01-15 | ⏳ |

---

## Palabras clave por guía

| Guía | Búsquedas que atiende |
|------|-----------------------|
| Qué es un centro de acopio | qué es un centro de acopio; centro de acopio qué es y para qué sirve |
| Qué necesitan los damnificados | qué necesitan los damnificados; qué es lo que más necesitan los damnificados; qué se puede donar a damnificados |
| Despensa para damnificados | lista de víveres para damnificados; qué lleva una despensa para damnificados; alimentos no perecederos para donar |
| Cómo donar medicamentos | qué medicamentos se pueden donar; cómo donar medicamentos; donar medicamentos no caducados / sin usar |
| Qué donar a Venezuela | qué donar a Venezuela; centro de acopio para Venezuela; cómo ayudar a Venezuela desde México |
| Kit de higiene | productos de higiene para donar |
| Qué donar en una inundación | qué donar en inundaciones |
| Qué donar en un desastre natural | qué donar en desastres naturales; se puede donar ropa usada |
| Qué llevar a un centro de acopio | qué llevar a un centro de acopio; acopio de víveres |
| Requisitos para abrir un centro | requisitos para abrir un centro de acopio; qué se necesita para un centro de acopio; cómo hacer un centro de acopio |
| Control de donaciones en Excel | control de donaciones en Excel; inventario de donaciones |
| Voluntario en un centro de acopio | voluntario centro de acopio |
| Cómo ayudar después de un desastre | cómo ayudar a los damnificados; cómo ayudar en un desastre natural |
