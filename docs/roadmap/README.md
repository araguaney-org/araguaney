# Acopio — Roadmap

## Progreso general

```mermaid
pie title Tareas completadas (674 tareas)
    "Listas" : 652
    "Pendientes" : 7
    "Canceladas" : 15
```

| Fase | Nombre | Listas | Pendientes | Canceladas | Progreso |
|------|--------|-------:|-----------:|-----------:|----------|
| 0 | [Scaffolding + multi-tenant + roles](phase-00-scaffolding.md) | 18 | 0 | 0 | ✅ 100% |
| 1 | [Catálogo e intake con validaciones](phase-01-catalog-intake.md) | 8 | 0 | 0 | ✅ 100% |
| 2 | [Caja homogénea, QR y etiqueta](phase-02-box-qr-label.md) | 6 | 0 | 0 | ✅ 100% |
| 3 | [Tarima, envío y manifiesto](phase-03-pallet-shipment-manifest.md) | 9 | 0 | 0 | ✅ 100% |
| 4 | [Panel agregado nacional + endurecimiento + OTP + scanning móvil](phase-04-national-dashboard-hardening.md) | 24 | 0 | 1 | ✅ 100% |
| 5 | [Studio — panel de administración + solicitudes](phase-05-studio.md) | 45 | 0 | 0 | ✅ 100% |
| 6 | [Catálogos de referencia + lookups en tiempo real](phase-06-catalog-integrations.md) | 37 | 0 | 0 | ✅ 100% |
| 7 | [Transferencias entre centros](phase-07-transfers.md) | 21 | 0 | 0 | ✅ 100% |
| 8 | [Mensajería entre usuarios](phase-08-messaging.md) | 22 | 0 | 0 | ✅ 100% |
| 9 | [Reportes de campaña](phase-09-reports.md) | 8 | 0 | 0 | ✅ 100% |
| 10 | [Endurecimiento de seguridad (post-auditoría)](phase-10-security-hardening.md) | 22 | 0 | 0 | ✅ 100% |
| 11 | [SEO y reposicionamiento genérico](phase-11-seo-positioning.md) | 31 | 0 | 0 | ✅ 100% |
| 12 | [Optimización y rendimiento](phase-12-optimization.md) | 31 | 0 | 0 | ✅ 100% |
| 13 | [Compliance y legal](phase-13-compliance-legal.md) | 10 | 0 | 10 | ✅ 100% |
| 14 | [Auto-registro de centros con aprobación](phase-14-center-self-registration.md) | 18 | 0 | 0 | ✅ 100% |
| 15 | [Deliverability de emails + aviso de solicitudes](phase-15-email-deliverability.md) | 16 | 0 | 0 | ✅ 100% |
| 16 | [Rediseño de plantillas de email con marca](phase-16-email-brand-redesign.md) | 10 | 0 | 0 | ✅ 100% |
| 17 | [AEO/GEO + expansión de keywords](phase-17-aeo-keyword-expansion.md) | 28 | 4 | 0 | 🟡 88% |
| 18 | [Pre-registro de donaciones por el donante](phase-18-donor-preregistration.md) | 24 | 0 | 0 | ✅ 100% |
| 19 | [Identidad estructurada del donante en el intake](phase-19-structured-donor-identity.md) | 9 | 0 | 0 | ✅ 100% |
| 20 | [Prevención de riesgos: responsabilidad y anti-lavado en especie](phase-20-risk-prevention.md) | 10 | 0 | 0 | ✅ 100% |
| 21 | [Logística: pesaje, declaración de mercancías y perfiles de paletizado](phase-21-logistics-weighing.md) | 12 | 0 | 0 | ✅ 100% |
| 22 | [Trazabilidad extendida: avión y destino](phase-22-extended-traceability.md) | 14 | 0 | 0 | ✅ 100% |
| 23 | [IA asistida: captura, catálogo y necesidades](phase-23-ai-assisted-capture.md) | 11 | 0 | 0 | ✅ 100% |
| 24 | [Observabilidad: que un fallo silencioso deje de serlo](phase-24-observability.md) | 16 | 0 | 0 | ✅ 100% |
| 25 | [Captura sin conexión: cola local y sincronización diferida](phase-25-offline-capture.md) | 14 | 0 | 0 | ✅ 100% |
| 26 | [Soporte de backend para el cliente nativo](phase-26-native-client-support.md) | 27 | 0 | 0 | ✅ 100% |
| 27 | [De quién es el día: zona horaria del centro](phase-27-center-timezone.md) | 6 | 0 | 0 | ✅ 100% |
| 28 | [Otro nombre para el mismo producto](phase-28-product-aliases.md) | 8 | 0 | 0 | ✅ 100% |
| 29 | [De `araguaney.lat` a `araguaney.org`](phase-29-domain-migration.md) | 22 | 1 | 2 | 🟡 96% |
| 30 | [Aprovechar Project Galileo](phase-30-galileo-hardening.md) | 6 | 0 | 0 | ✅ 100% |
| 31 | [Entrar a un centro con un enlace o un QR](phase-31-center-join-invites.md) | 20 | 0 | 0 | ✅ 100% |
| 32 | [Portugués (pt-BR) donde lo necesita la app](phase-32-portuguese.md) | 10 | 0 | 0 | ✅ 100% |
| 33 | [Guías para donar y para abrir un centro, en tres idiomas](phase-33-trilingual-guides.md) | 22 | 1 | 0 | 🟡 96% |
| 34 | [Todo el sitio público en portugués](phase-34-portuguese-public-site.md) | 14 | 1 | 0 | 🟡 93% |
| 35 | [Auditoría de seguridad de diciembre de 2026](phase-35-security-audit-dec-2026.md) | 19 | 0 | 2 | ✅ 100% |
| 36 | [Row-Level Security que de verdad filtra](phase-36-row-level-security.md) | 9 | 0 | 0 | ✅ 100% |
| 37 | [La administración nacional ve todo y opera lo suyo](phase-37-national-admin-center-assignments.md) | 8 | 0 | 0 | ✅ 100% |
| 38 | [Mapa de centros: toda la red de un vistazo](phase-38-center-map.md) | 8 | 0 | 0 | ✅ 100% |
| **Total** | | **652** | **7** | **15** | **🟡 97%** |

> **Canceladas (11):** la tarea 16 de la Fase 29 (mover el webhook de Resend) no aplica mientras el webhook siga apagado a propósito; el hueco queda en `docs/observability.md`. Las otras diez: el bloque de donativos/pagos de la Fase 13 (Grupo B: entidad receptora,
> asesoría legal/contable, procesador de pagos, T&C de donación, transparencia) se canceló el
> 2026-09-03. Contradice el no-objetivo declarado en `CLAUDE.md` §2 ("No gestiona dinero ni
> donativos económicos") y no hay decisión de negocio de habilitarlo. El diseño queda documentado
> en [`phase-13-compliance-legal.md`](phase-13-compliance-legal.md) por si se retoma algún día,
> pero deja de contar como progreso pendiente. El Grupo A de esa misma fase (privacidad, lo que
> aplica hoy) está completo.
>
> **Movidas (2), contadas como canceladas en la Fase 35:** las tareas 6 y 7 de esa fase (rol de base sin `BYPASSRLS` y políticas para las tablas nuevas) se volvieron la [Fase 36](phase-36-row-level-security.md), donde cuentan como pendientes.

> **Pendientes (7), agrupadas por quién las destraba.** Ninguna se cierra con código en
> este repositorio.
>
> - **Persona con las cuentas del proyecto (3):**
>   - F17 #8: postular en los directorios con el copy y el anuncio ya listos en
>     [`docs/seo/`](../seo/entity-registration.md).
>   - F17 #6: el ítem de Wikidata, bloqueado a propósito hasta que la #8 deje menciones
>     independientes.
>   - F17 #17: grabar el video demo.
> - **Tiempo (3):**
>   - F29 #11: Google termina de pasar `.lat` a `.org` al rastrear; la próxima medición de
>     Search Console es alrededor del 2026-12-23.
>   - F33 #23: medir las impresiones de las guías nuevas alrededor del 2027-01-15.
>   - F34 #12: medir las impresiones de las páginas en portugués alrededor del 2027-01-15.
> - **Adopción (1):**
>   - F17 #31: reporte en ReliefWeb a través del primer centro con registro legal que use
>     Araguaney. ReliefWeb no publica a proyectos sin entidad legal (respuesta del 2026-12-03).
>
> Las revisiones mensuales de citas en IA y de Bing (F17 #19 y #20) se cerraron el
> 2026-11-28 como rutina: viven en [`docs/seo-maintenance.md`](../seo-maintenance.md).
>
> Las dos tareas de plan de pago de Vercel (F04 #9, F29 #24) se cancelaron el 2026-11-28:
> el proyecto se queda en el plan gratuito.
>
> **Contexto de fases cerradas:**
>
> - **Fase 20:** los textos legales se publicaron el 2026-11-28, tras la revisión de un abogado
>   externo, que los aprobó sin cambios ([registro](../legal/phase-20-review-notes.md)). El
>   borrador fiscal de la Fase 21 quedó sin uso: la declaración de mercancías dejó de ser
>   específica de un país.
> - **Fase 23 (IA asistida): las cuatro capacidades están encendidas en producción.** Lo
>   comprobó una revisión del entorno el 2026-11-28, aunque el código las trae apagadas por
>   defecto y la regla de la fase es no encender ninguna sin superar su umbral. No consta
>   cuándo se encendieron ni que las cuatro lo hayan superado: el mapeo de texto sí (93% el
>   2026-11-28, Fase 28 task 8); las otras tres no tienen medición registrada. Ese mismo día se encontró
>   la cuenta del proveedor sin créditos, fallando en silencio. Desde entonces esa falla
>   alerta (Fase 24, task 15). Diseño en
>   [su spec](../superpowers/specs/2026-07-29-ai-assisted-capture-design.md).
> - **Fase 26:** el despacho de push está prendido en producción y verificado de punta a punta
>   el 2026-09-03. Avisa de una revisión de riesgo abierta, un envío entregado y un mensaje
>   privado recibido. La tarea 21 (2026-11-28) publica en la API la versión vigente de los
>   términos, que la app 1.3.0 usa para aceptarlos.
> - **Fase 17, tasks 25 y 28 (2026-11-28):** sin portugués ni campo de región por ahora, y sin
>   página para bancos de alimentos; el FAQ aclara el alcance. Las dos decisiones dicen qué
>   señal las reabriría.

> Envs opcionales (Sentry, Slack, Google Safe Browsing, Encryption Key) se pueden agregar en cualquier momento sin cambios de código.

---

## Dependencias entre fases

```
Fase 0 ─► Fase 1 ─► Fase 2 ─► Fase 3 ─► Fase 4
                └──────────────► (panel agregado usa datos de 1–3)
                                              │
                                              └──► Fase 5 (Studio)
```

- Fase 4 (endurecimiento + scanning móvil) puede solaparse con 2–3 según prioridad mediática.
- Fase 5 (Studio) depende de Fase 0 (usuarios/roles) pero es independiente de 1–4; puede arrancarse en paralelo.
- Fase 7 (Transferencias) depende de Fases 1–3 (Box/Pallet/Shipment ya deben existir) y de Fase 6 (campaign_id en intakes, scoping de ProductType).
- Fase 8 (Mensajería) depende de Fase 6 (user_campaigns ya debe existir para validar el scope de campaña).

---

## Notas de edición

> **Este repositorio es público.** El roadmap y los specs se leen desde fuera,
> así que al escribirlos: nada de credenciales, correos de operación, hosts de
> infraestructura ni datos de cuentas de prueba. Y en controles de seguridad o
> antifraude, publica el **mecanismo** pero no el **parámetro** que determina
> cuándo se activa (umbrales, límites, ventanas): esos viven en variables de
> entorno. Documentar un hueco conocido está bien; escribir el paso a paso para
> aprovecharlo, no.

Cada fase vive en su propio archivo bajo `docs/roadmap/`. Al editar:

- Actualiza el archivo de fase con el cambio de tarea (✅ Done / 🟡 In progress / ⬜ Pendiente /
  🚫 Cancelada — se decidió no hacerla, se documenta el porqué y deja de contar como pendiente).
- Actualiza los totales, el pie chart y la columna Canceladas en este índice al completar,
  cancelar o agregar tareas.
- Nuevas fases: archivo `phase-NN-<slug>.md` + fila en la tabla de arriba.
