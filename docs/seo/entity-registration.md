# Registro de entidad: Wikidata y directorios

> Fase 17, tasks 6 (Wikidata) y 8 (menciones de marca / directorios).
> Este documento es operativo: todo lo que hay aquí está listo para copiar y
> pegar. Los identificadores de Wikidata fueron verificados contra su API
> (`wbgetentities`), no escritos de memoria.

## Por qué importa

Los motores de respuesta (ChatGPT, Perplexity, AI Overviews) no citan una URL:
citan una **entidad** que resolvieron previamente. `sameAs` en el schema del
sitio declara qué perfiles son "la misma cosa", pero esa declaración vale poco
si nadie más la confirma. Wikidata y los directorios son la confirmación
externa.

---

## Orden recomendado: primero directorios, después Wikidata

Wikidata acepta un ítem si cumple **al menos uno** de tres criterios. El que
aplica a Araguaney es el segundo: *"se refiere a una instancia de una entidad
claramente identificable que puede describirse usando referencias serias y
públicamente disponibles"*.

Hoy casi todas nuestras referencias son autopublicadas (el propio sitio, el
repositorio). Un ítem creado solo con esas fuentes **puede ser propuesto para
borrado** por la comunidad. No es automático, pero el riesgo es real y el
esfuerzo se pierde.

Por eso conviene invertir el orden del roadmap: **hacer la task 8 primero**.
Una entrada en el DPG Registry o en un catálogo de tecnología humanitaria es
exactamente el tipo de referencia independiente que sostiene el ítem.

---

## Task 8: directorios y menciones

### Prioridad 1: Digital Public Goods Registry

El encaje más fuerte, y el que produce la referencia de mayor autoridad. El
DPG Standard tiene **9 indicadores**. Autoevaluación con la evidencia que ya
existe en el repositorio:

| # | Indicador | Estado | Evidencia / qué falta |
|---|---|---|---|
| 1 | Relevancia para los ODS | ⚠️ | Encaje claro con **ODS 11.5** (reducir pérdidas por desastres) y **ODS 17** (alianzas). **Falta declararlo explícitamente** en el README o en `/nosotros`: el indicador exige que el proyecto indique a qué ODS contribuye |
| 2 | Licencia abierta | ✅ | AGPL-3.0 (`LICENSE`), aprobada por OSI |
| 3 | Propiedad clara | ✅ | Repo en la organización `araguaney-org`; fundador identificado en `/nosotros` con perfil público |
| 4 | Independencia de plataforma | ✅ | `backend/Dockerfile`, `frontend/Dockerfile` y `docker-compose.yml`. Stack sin dependencias propietarias obligatorias: FastAPI + Postgres + Next.js. Vercel y Railway son conveniencia, no requisito |
| 5 | Documentación | ✅ | `README.md`, `CLAUDE.md` (dominio y reglas), `CONTRIBUTING.md` (setup reproducible sin servicios externos), `docs/` |
| 6 | Extracción de datos no-PII | ✅ | De personas beneficiarias no existe ni un dato. Los exportes (manifiesto PDF/XLSX, reportes CSV) llevan inventario, nunca datos del donante, y la ficha pública del QR muestra estado y contenido, nunca quién donó |
| 7 | Privacidad y leyes aplicables | ✅ | Aviso de privacidad y términos publicados, con categoría propia para quien dona; plazos de conservación declarados; purga automática de lo no confirmado; borrado autoservicio; derechos ARCO con contacto público. Alineado con LFPDPPP (MX) **por régimen**, ya no por ausencia de datos |
| 8 | Estándares abiertos y buenas prácticas | ✅ | WHO Guidelines for Medicine Donations, catálogo IFRC/ICRC, IOM ERIC, UNSPSC, GS1, documentados en `/nosotros` |
| 9A | Privacidad y seguridad de datos | ✅ | `SECURITY.md` con canal privado, `docs/security.md` con las capas, suite de aislamiento multi-tenant en CI, secret scanning + push protection |
| 9B | Contenido inapropiado / ilegal | ✅ | No hay contenido generado por usuarios público. La mensajería es interna entre operadores autenticados |
| 9C | Protección contra acoso | ✅ | Sin funciones sociales públicas. Mensajería con guard de participante y auditoría por acción. `CODE_OF_CONDUCT.md` con canal de reporte |

**Única brecha real: el indicador 1.** Antes de postular, declarar los ODS en
el README. Propuesta de redacción:

> **Objetivos de Desarrollo Sostenible**
> Araguaney contribuye al **ODS 11.5** (reducir significativamente las pérdidas
> causadas por desastres) mejorando la trazabilidad y la eficiencia de la
> logística de ayuda humanitaria en especie, y al **ODS 17.16-17.17** (alianzas)
> al dar a centros de acopio independientes un estándar común de coordinación.

### Cómo se postula (portal web, con cuenta)

> **El proceso cambió.** Hasta 2024 la nominación era un PR con un archivo JSON
> al repositorio `DPGAlliance/publicgoods-candidates`. Ese repo está
> **archivado y en solo lectura** desde agosto de 2024: los PRs nuevos ya no se
> pueden abrir. Ahora se postula desde un portal web.

Pasos:

1. **Autoevaluación** con el *DPG Eligibility Tool* y lectura de la *DPG
   Submission Guide*, ambos enlazados desde
   [digitalpublicgoods.net/decoded](https://digitalpublicgoods.net/decoded).
2. **Verificar que no esté ya listado**: buscar Araguaney en el
   [DPG Registry](https://digitalpublicgoods.net/registry).
3. **Iniciar la postulación** en
   [app.digitalpublicgoods.net/signup](https://app.digitalpublicgoods.net/signup).
   Se puede empezar a llenar sin cuenta; pide crear cuenta y verificar el email
   solo para enviarla. Una solución por postulación.
4. **Llenar el formulario** con los datos de abajo.
5. **Enviar** y responder por el portal las aclaraciones que pida el equipo de
   revisión. Es revisión manual y puede tomar semanas.

Contacto para dudas del proceso: `hello@digitalpublicgoods.net`.

### Datos listos para el formulario

El archivo [`dpg-nominee-araguaney.json`](dpg-nominee-araguaney.json) mantiene
todas las respuestas en un solo lugar. Ya no se sube a ningún lado: **es la
fuente de la que se copia y pega** en el portal. Contiene la descripción en
inglés, los dos ODS con su texto de evidencia, licencia, sectores, repositorio
y organización responsable.

> **Sobre la licencia**: el JSON usa el identificador SPDX corto `AGPL-3.0`
> porque era el que aceptaba el esquema del repositorio archivado. Si el
> formulario web ofrece una lista, elegir la opción de AGPL v3; si acepta texto
> libre, el identificador correcto para nuestro caso es **`AGPL-3.0-only`**
> (es lo que declara `package.json`, y significa "solo la versión 3", sin el
> "or later").

> **Antes de postular**: el campo `contact_email` apunta a
> `security@araguaney.org`. Si prefieres un buzón general (`hola@`, `contacto@`),
> créalo y úsalo en el formulario.

### Respuestas por indicador (para copiar al formulario)

La guía de postulación pide **evidencia con enlaces** para cada uno de los 9
indicadores. Estas son las respuestas con las URLs exactas.

**1. Relevancia para los ODS**: usar el texto de `SDGs` en
[`dpg-nominee-araguaney.json`](dpg-nominee-araguaney.json) (ODS 11 target 11.5
y ODS 17 targets 17.16-17.17, cada uno con su evidencia).

**2. Licencia abierta**: AGPL-3.0, aprobada por OSI:
https://github.com/araguaney-org/araguaney/blob/main/LICENSE

**3. Propiedad clara**: repositorio bajo la organización `araguaney-org`;
sección "Licencia y marca" del README
(https://github.com/araguaney-org/araguaney#licencia-y-marca), que separa el
código libre de la marca; sección "Propiedad y responsabilidad de los datos"
de los Términos (https://www.araguaney.org/terminos); autoría del fundador en
https://www.araguaney.org/nosotros

**4. Independencia de plataforma**: sin dependencias propietarias
obligatorias: FastAPI + PostgreSQL + Next.js, todos open source.
`backend/Dockerfile`, `frontend/Dockerfile` y `docker-compose.yml` permiten
correr la pila completa en cualquier infraestructura. Vercel y Railway son la
instancia oficial, no un requisito. Servicios externos opcionales (Sentry,
Cloudinary, Resend) degradan de forma controlada o se sustituyen por
configuración.

**5. Documentación**: README (arquitectura, stack, setup),
[`CONTRIBUTING.md`](https://github.com/araguaney-org/araguaney/blob/main/CONTRIBUTING.md)
(entorno de desarrollo reproducible sin servicios externos), `CLAUDE.md`
(reglas de dominio y de negocio), carpeta `docs/`, y manuales de usuario dentro
de la app en `/dashboard/ayuda`.

**6. Mecanismo de extracción de datos no-PII**: el inventario se exporta sin
datos personales:
- Manifiesto / packing list en PDF y **XLSX** por envío
  (`POST /v1/shipments/{id}/manifest.xlsx`, formato alineado a IFRC).
- Reportes de campaña en **CSV** (`POST /v1/reports/campaign/{id}/export.csv`).
- **API REST** en JSON para todo el modelo de dominio.
No hay PII que exportar: el sistema no registra datos de donantes ni
beneficiarios.

**7. Privacidad y cumplimiento legal**: de las personas beneficiarias no se
recoge nada. Sí se recogen datos de las **personas operadoras** (nombre, correo
institucional) y, solo cuando se identifican, de **quien dona**: donar es
anónimo por defecto, el pre-registro en línea pide nombre y correo para enviar
el código QR, y todo tiene plazo de conservación declarado (detalle en el campo
`privacy_note` del JSON). Aviso de privacidad:
https://www.araguaney.org/aviso-de-privacidad · Términos:
https://www.araguaney.org/terminos · Jurisdicción y ley aplicable: México
(LFPDPPP), declarada en los Términos.

**8. Estándares abiertos y buenas prácticas**: WHO Guidelines for Medicine
Donations (vida útil, INN, controlados), catálogo de materiales IFRC/ICRC, IOM
Emergency Relief Items Catalogue, taxonomía UNSPSC, códigos GS1/GTIN. Todos
listados con su función en https://www.araguaney.org/nosotros

**9. No causar daño por diseño**
- *Borrado de datos*: la cancelación ARCO se atiende de forma manual por el canal
  publicado (`privacidad@araguaney.org`); los adjuntos de mensajería se purgan
  automáticamente al vencer. **No hay borrado autoservicio en producto**: es la
  única respuesta del cuestionario que hoy admite un "no existe", y quedó como
  task 19 de la Fase 13 con el diseño esbozado (anonimizar en vez de borrar en
  cascada, para no romper la trazabilidad del inventario).
- *Datos personales y seguridad*: solo cuentas de operadores. Contraseñas con
  bcrypt, JWT con lista de revocación, cifrado de columnas sensibles,
  rate limiting, WAF de Cloudflare, headers de seguridad y CSP. Aislamiento
  entre centros verificado por una suite de tests que corre en cada PR
  (`backend/tests/tenant/`). Política de reporte:
  [`SECURITY.md`](https://github.com/araguaney-org/araguaney/blob/main/SECURITY.md),
  con reporte privado habilitado en GitHub.
- *Contenido ilegal o inapropiado*: no hay contenido público generado por
  usuarios. La mensajería es interna entre operadores autenticados de centros
  aprobados.
- *Protección frente al acoso*: sin funciones sociales públicas; la mensajería
  exige ser participante del hilo o miembro de la campaña, y cada acción queda
  en la auditoría. Código de conducta:
  [`CODE_OF_CONDUCT.md`](https://github.com/araguaney-org/araguaney/blob/main/CODE_OF_CONDUCT.md)

### Después de postular

- Revisión técnica del equipo del DPG, objetivo **30 días** (varía con el
  volumen de solicitudes).
- Si se aprueba: entrada en el DPG Registry y acceso a la comunidad de Product
  Owners.
- **El reconocimiento vale un año.** Hay que responder la renovación anual y
  seguir cumpliendo el Standard; si no, la solución pasa a estado *Expired*.
  Anotado en el runbook de mantenimiento (`docs/seo-maintenance.md`).

### Prioridad 2: catálogos de tecnología humanitaria

| Directorio | Encaje | Nota |
|---|---|---|
| **ReliefWeb** (OCHA) | alto | Publica anuncios y recursos del sector. Solo acepta organizaciones con registro legal (confirmado el 2026-12-03): la vía es el reporte de un centro que adopte Araguaney (Fase 17, task 31) |
| **Humanitarian Data Exchange (HDX)** | medio | Más orientado a datasets que a software; encaja si algún día se publica el panel agregado como dataset abierto |
| **NetHope Solutions Center** | — | Ya no existe: desde 2026 redirige a nethope.org (comprobado el 2026-11-28) |
| **OpenSourceAlternative.to / AlternativeTo** | medio | Encaja con la página comparativa vs Excel (task 10, ya publicada) |
| **Product Hunt** | bajo-medio | Tráfico y un backlink, pero audiencia poco alineada. Solo si hay demo grabada (task 17) |
| **Awesome Humanitarian / listas GitHub** | bajo | PRs a listas `awesome-*` del sector. Esfuerzo mínimo |

### Copy listo para formularios

**Nombre**: Araguaney

**Tagline (ES)**: El estándar común para coordinar centros de acopio y
logística de ayuda humanitaria.

**Tagline (EN)**: The common standard for coordinating aid collection centers
and humanitarian logistics.

**Descripción corta (ES, ~50 palabras)**:
> Araguaney es software libre y gratuito para centros de acopio: registra
> donaciones en especie por ítem, las empaca en cajas homogéneas con QR, las
> consolida en tarimas y envíos con manifiesto exportable para aduana, y suma
> el stock de todos los centros en un panel nacional. No guarda ningún dato de
> las personas que reciben la ayuda, y donar es anónimo por defecto.

**Descripción corta (EN, ~50 palabras)**:
> Araguaney is free and open-source software for aid collection centers: it
> registers in-kind donations item by item, packs them into homogeneous boxes
> with QR codes, consolidates them into pallets and shipments with a
> customs-ready manifest, and aggregates every center's stock into a national
> dashboard. It stores no data about aid recipients, and donating is anonymous
> by default.

**Enlaces**: sitio `https://www.araguaney.org` · código
`https://github.com/araguaney-org/araguaney` · licencia AGPL-3.0

---

## Task 6: ítem de Wikidata

### Identificadores verificados

Propiedades (verificadas vía `wbgetentities`):

| Propiedad | ID | Tipo |
|---|---|---|
| instance of | `P31` | item |
| copyright license | `P275` | item |
| official website | `P856` | url |
| source code repository URL | `P1324` | url |
| programmed in | `P277` | item |
| inception | `P571` | time |
| founder | `P112` | item |
| developer | `P178` | item |
| has use | `P366` | item |
| described at URL | `P973` | url |
| country | `P17` | item |

Valores (QIDs verificados):

| Concepto | QID |
|---|---|
| software | `Q7397` |
| web application | `Q189210` |
| free software | `Q341` |
| GNU AGPL v3.0 | `Q27017232` |
| GNU AGPL v3.0 or later | `Q27020062` |
| humanitarian aid | `Q826745` |
| Python | `Q28865` |
| JavaScript | `Q2005` |
| TypeScript | `Q978185` |

> Cuidado con la licencia: `Q27017232` es "version 3.0" y `Q27020062` es
> "version 3.0 or later". Nuestro `LICENSE` es el texto de AGPL-3.0 y
> `package.json` declara `AGPL-3.0-only`, así que el valor correcto es
> **`Q27017232`**.

### Payload para QuickStatements

Crear el ítem en [quickstatements](https://quickstatements.toolforge.org/)
(modo v1, una sentencia por línea). `LAST` se refiere al ítem recién creado:

```
CREATE
LAST	Len	"Araguaney"
LAST	Les	"Araguaney"
LAST	Den	"free and open-source software for coordinating humanitarian aid collection centers"
LAST	Des	"software libre para coordinar centros de acopio de ayuda humanitaria"
LAST	P31	Q7397
LAST	P31	Q189210
LAST	P31	Q341
LAST	P275	Q27017232
LAST	P856	"https://www.araguaney.org"
LAST	P1324	"https://github.com/araguaney-org/araguaney"
LAST	P277	Q28865
LAST	P277	Q978185
LAST	P571	+2026-00-00T00:00:00Z/9
LAST	P366	Q826745
```

Notas:

- `P571` usa precisión `/9` (año) porque solo afirmamos 2026, no una fecha
  exacta.
- `P112` (founder) requiere que exista un ítem de persona para Antony Delgado.
  **No crear uno**: la notabilidad de una persona en Wikidata es más exigente
  que la de un proyecto y sería el primer candidato a borrado. Omitir hasta
  que haya cobertura independiente sobre la persona.
- `P178` (developer) apuntaría a un ítem de la organización, que tampoco
  existe. Misma decisión: omitir.

### Después de crear el ítem

1. Anotar el QID resultante.
2. Agregarlo a `BRAND_SAME_AS` en `frontend/src/lib/seo.ts`:
   ```ts
   export const BRAND_SAME_AS: readonly string[] = [
     "https://www.linkedin.com/company/araguaney-lat",
     "https://github.com/araguaney-org",
     "https://www.wikidata.org/wiki/Q<QID>",   // ← nuevo
   ]
   ```
   Fluye automáticamente al `Organization` schema; no hay más cambios de código.
3. Agregar como referencias del ítem (`P973` o referencias por declaración) las
   fuentes independientes que existan para entonces: entrada en el DPG Registry,
   catálogo donde esté listado.

### Riesgo a tener presente

Si el ítem se crea únicamente con fuentes autopublicadas, cualquier editor
puede abrir una solicitud de borrado y la decisión queda en la comunidad. Es
reversible (se puede recrear con mejores referencias), pero conviene no quemar
el intento: **crear el ítem cuando exista al menos una referencia
independiente**.

---

## Estado

**Postulación al DPG Registry enviada el 2026-07-27.** Estado: *under review*.

> **Actualización 2026-07-30 — la postulación quedó desfasada y hay que avisar.**
> Entre el envío y hoy salieron el pre-registro de donaciones (Fase 18) y la
> identidad estructurada del donante (Fase 19), así que la frase enviada —"no
> almacena datos personales de donantes"— dejó de ser cierta. No invalida nada:
> una entrada del registro se mantiene viva y el proyecto puede evolucionar. Lo
> que no puede quedarse es una afirmación falsa en una solicitud en revisión.
> Corregido en el sitio público, el README y `dpg-nominee-araguaney.json`
> (campo `privacy_note` con la justificación nueva de los indicadores 6, 7 y 9).
> **Avisado a la DPG Alliance el 2026-07-30** (`hello@digitalpublicgoods.net`),
> con la corrección de los indicadores 6, 7 y 9 y la pregunta de si actualizamos
> nosotros la solicitud en el portal o la enmiendan ellos. Sin respuesta todavía.
>
> **Actualización 2026-11-28.** La solicitud (`GID0093985`) sigue *Under review* y el
> portal ya no deja editarla. Revisada en modo lectura, todavía tenía:
> - todo en `.lat`, incluidas las evidencias del indicador 6 en `api.araguaney.lat`, el
>   dominio de la API que se retiró ese mismo día (Fase 29, task 19);
> - la organización de GitHub con su nombre anterior;
> - la afirmación sobre datos de donantes, en la descripción corta y en el indicador 7.
>
> Se les escribió de nuevo con los enlaces nuevos (`api.araguaney.org/docs` y
> `/openapi.json` en primer lugar), la corrección de privacidad y los documentos legales
> publicados el 2026-11-28, y se pidió que actualicen la solicitud o digan cómo hacerlo.
La revisión es manual y el objetivo declarado por la DPG Alliance es de 30 días,
variable según el volumen de solicitudes. Si piden aclaraciones, llegan por el
portal.

> **De esta fecha se cuenta la renovación anual.** El reconocimiento vale un año;
> el checklist de qué revisar antes de confirmarla está en
> [`../seo-maintenance.md`](../seo-maintenance.md).

- [x] Declarar ODS en el README (brecha del indicador 1 del DPG)
- [x] Postular al DPG Registry (enviada el 2026-07-27, en revisión)
- [x] Anuncio de lanzamiento open source (base para ReliefWeb y otros):
  borrador en [`launch-announcement.md`](launch-announcement.md), listo para
  publicar
- [ ] Alta en 2-3 catálogos de tecnología humanitaria. Enviadas el 2026-11-28,
  a la espera de que las acepten:
  - PR a [`DisasterTechCrew/awesome-disastertech`](https://github.com/DisasterTechCrew/awesome-disastertech/pull/9),
    en *General solutions*. Es una lista con pocas fusiones: tiene PRs abiertos
    desde marzo.
  - Sugerencia a [`EticaAI/awesome-humanitarian-foss`](https://github.com/EticaAI/awesome-humanitarian-foss/issues/8),
    que pide las altas por issue. **Aceptada el 2026-12-16:** tras la
    declaración de autoría, el mantenedor fusionó
    [#10](https://github.com/EticaAI/awesome-humanitarian-foss/pull/10), que agrega
    la fila en *Humanitarian Logistics* con la etiqueta `under-revision`.
  - **ReliefWeb:** comunicado de prensa enviado el 2026-11-28 por correo a la
    dirección de envíos de ReliefWeb, en inglés y español, a partir de
    [`launch-announcement.md`](launch-announcement.md), con la pregunta de si hace
    falta registrar la organización como fuente. La revisión es editorial: puede
    rechazarlo si lo lee como promoción de un producto.
    2026-12-03: ReliefWeb pidió informe anual y registro ante un gobierno, porque
    solo publica a organizaciones. La respuesta aclara que Araguaney es un proyecto de
    código abierto sin entidad legal. Queda la vía de un centro que lo adopte
    (Fase 17, task 31).
  - **NetHope: descartado.** El *Solutions Center* ya no existe:
    `solutionscenter.nethope.org` redirige a la portada de NetHope (comprobado el
    2026-11-28) y el sitio no ofrece directorio ni vía para proponer herramientas.
  - **Product Hunt:** pospuesto hasta que haya video demo (Fase 17, task 17).
  - **AlternativeTo:** pendiente; pide crear una cuenta gratuita.
- [ ] Crear el ítem de Wikidata (después de la primera referencia independiente)
- [ ] Agregar el QID a `BRAND_SAME_AS`
