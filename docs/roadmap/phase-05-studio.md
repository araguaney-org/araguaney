### Fase 5 — Studio (panel de administración nacional) ✅ — 40/40

> Panel exclusivo para `national_admin`: gestión unificada de usuarios, campañas, centros y trazas de auditoría.
> Criterios de aceptación: el `national_admin` puede crear/editar/desactivar usuarios y campañas desde `/studio`; toda acción relevante queda registrada en el log de auditoría; los eventos se purgan automáticamente a los 90 días.

---

#### Estructura de rutas `/studio`

```
/studio                    → hub: accesos rápidos + métricas clave
/studio/users              → listado de usuarios (todos los centros)
/studio/users/new          → crear usuario + asignar centro y rol
/studio/campaigns          → gestión de campañas (mover desde /dashboard/campaigns)
/studio/centers            → gestión de centros   (mover desde /dashboard/centers)
/studio/audit              → log de auditoría con filtros
```

> Las páginas de `/dashboard/campaigns` y `/dashboard/centers` quedan como alias o redirigen a `/studio/*` para no romper flujos existentes.

---

#### Backend — Auditoría

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 1 | Migración `008_audit_and_requests` | Tabla `audit_log(id, user_id FK, action, entity_type, entity_id, metadata JSONB, ip, created_at)`; índices en `(entity_type, entity_id)`, `(user_id)`, `(created_at)` | 🟡 | ✅ Hecho |
| 2 | Modelo + repository `AuditLog` | Modelo SQLAlchemy; `AuditRepository.log(user, action, entity)` helper; sin lógica de negocio, solo escritura | 🟢 | ✅ Hecho |
| 3 | Middleware / decorator de auditoría | Utility `fire_audit(background_tasks, action, entity_type, ...)` — fire-and-forget via `BackgroundTasks`; abre sesión propia, no bloquea la respuesta | 🟠 | ✅ Hecho |
| 4 | Cobertura de eventos críticos (operación) | `INTAKE_CREATED`, `BOX_SEALED`, `PALLET_CLOSED`, `SHIPMENT_CLOSED`, `SHIPMENT_SHIPPED`; user create/patch ya cubierto en studio.py | 🟠 | ✅ Hecho |
| 30 | Cobertura de eventos de usuarios | `USER_INVITED` (al crear con clave temporal), `USER_REINVITED`, `USER_PASSWORD_CHANGED`, `USER_ROLE_CHANGED`, `USER_DEACTIVATED`, `USER_ACTIVATED`; `fire_audit` en cada endpoint correspondiente | 🟡 | ✅ Hecho |
| 5 | Job de purga automática (ARQ) | Cron ARQ `purge_audit_logs_cron` diario 03:00 UTC; borra `created_at < now() - AUDIT_RETENTION_DAYS(90)`; registrado en `WorkerSettings.cron_jobs` | 🟡 | ✅ Hecho |
| 6 | Endpoint de consulta de auditoría | `GET /v1/studio/audit` — solo `national_admin`; filtros: `entity_type`, `user_id`, `from_date`, `to_date`; paginado (limit/offset); rate-limited | 🟡 | ✅ Hecho |

---

#### Backend — Gestión de usuarios

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 7 | Endpoint listar usuarios (admin) | `GET /v1/studio/users` — devuelve todos los usuarios con `center_id`, `center_role`, `is_active`; filtros por centro, rol y estado | 🟡 | ✅ Hecho |
| 8 | Endpoint crear usuario (admin) | `POST /v1/studio/users` — `national_admin` crea usuarios en cualquier centro; genera clave temporal; envía email de invitación; `must_change_password = true` | 🟠 | ✅ Hecho |
| 9 | Endpoint editar usuario (admin) | `PATCH /v1/studio/users/{id}` — cambiar `center_id`, `center_role`, `is_active`; registrar en auditoría | 🟡 | ✅ Hecho |
| 23 | `must_change_password` en modelo y login | Campo `must_change_password: bool` en `User`; migración `009_must_change_password`; login retorna flag; el frontend redirige a `/change-password` si está activo | 🟠 | ✅ Hecho |
| 24 | Endpoint cambio de contraseña (perfil) | `PATCH /v1/auth/me/password` — requiere contraseña actual + nueva; limpia `must_change_password`; disponible para todos los roles | 🟡 | ✅ Hecho |
| 25 | Endpoint "Reinvitar" | `POST /v1/studio/users/{id}/reinvite` (national_admin) + `POST /v1/centers/{id}/users/{id}/reinvite` (coordinator); genera nueva clave temporal, pone `must_change_password = true` | 🟡 | ✅ Hecho |
| 26 | Endpoint crear volunteer (coordinator) | `POST /v1/centers/{id}/users` — `coordinator` crea usuarios en su propio centro; `is_verified=true`, `must_change_password=true` | 🟡 | ✅ Hecho |

---

#### Frontend — Layout y hub

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 10 | Layout `/studio` | Layout con sub-navegación lateral (Users / Campaigns / Centers / Audit / Requests); guard `national_admin`; separado visualmente del dashboard operativo | 🟡 | ✅ Hecho |
| 11 | Hub `/studio` | Tarjetas de acceso rápido + métricas clave: centros activos, campañas activas, usuarios totales, categorías activas | 🟢 | ✅ Hecho |

---

> **Historia de las tasks 12, 13 y 16.** Estuvieron marcadas como hechas cuando
> `/studio/users` y `/studio/audit` eran marcadores de "Próximamente". La
> pantalla completa sí existía —en `/dashboard/admin/*`, llamando ya a
> `/v1/studio/*`— pero no estaba expuesta donde el superadmin la busca. Se
> descubrió abriendo las páginas, no leyendo el código, y se corrigió marcándolas
> pendientes primero y exponiéndolas después.
>
> `/studio/settings` sigue siendo un marcador: no hay backend de configuración
> que enseñar.


#### Frontend — Usuarios

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 12 | Listado de usuarios `/studio/users` | Tabla con nombre, email, centro, rol, estado activo/inactivo; filtro por rol; botón de crear; botón "Reinvitar" por fila | 🟡 | ✅ Hecho |
| 13 | Formulario de crear/editar usuario | Campos: nombre, email, contraseña temporal, centro (UUID), rol; edición inline de rol e is_active | 🟠 | ✅ Hecho |
| 27 | Página `/change-password` | Página standalone (sin nav) que aparece tras login con `must_change_password`; formulario: contraseña actual + nueva + confirmación; redirige a dashboard al completar | 🟡 | ✅ Hecho |
| 28 | Sección de contraseña en perfil | En `/dashboard/settings`: componente `ChangePasswordForm`; disponible para todos los roles | 🟡 | ✅ Hecho |
| 29 | User manager para coordinador | `/dashboard/team` — coordinador ve usuarios de su centro; botón crear volunteer; botón "Reinvitar" por fila | 🟡 | ✅ Hecho |
| 39 | Sidebar colapsable | `PanelLeftClose`/`PanelLeftOpen` (Lucide); iconos en cada ítem de nav; modo colapsado (w-14, solo iconos + tooltip); modo expandido (w-56, icono + etiqueta); estado persistido en `localStorage`; `lucide-react` instalado | 🟡 | ✅ Hecho |

---

#### Frontend — Campaña y centros (migración desde /dashboard)

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 14 | Mover campaña a `/studio/campaigns` | Re-export desde `app/studio/campaigns/page.tsx` apuntando a `app/dashboard/campaigns/page.tsx` | 🟢 | ✅ Hecho |
| 15 | Mover centros a `/studio/centers` | Re-export desde `app/studio/centers/page.tsx` apuntando a `app/dashboard/centers/page.tsx` | 🟢 | ✅ Hecho |

---

#### Frontend — Auditoría

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 16 | Log de auditoría `/studio/audit` | Tabla paginada con filtros por tipo de entidad; columnas: fecha/hora, acción, entidad, IP; expandir metadata; paginación | 🟡 | ✅ Hecho |

---

---

#### Solicitudes / Mensajería interna (`/studio/requests`)

> Canal de comunicación entre el equipo operativo (coordinadores y voluntarios) y los administradores en `/studio`.
> Los operadores pueden abrir una solicitud cuando falta algo — un producto, una categoría, un ajuste — y el admin responde desde Studio sin salir de la plataforma.

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 17 | Migración `008_audit_and_requests` | Tabla `requests` + `request_messages`; estados: `OPEN \| IN_PROGRESS \| RESOLVED \| CLOSED` | 🟡 | ✅ Hecho |
| 18 | Endpoints de solicitudes (backend) | `POST /v1/requests`, `GET /v1/requests`, `POST /v1/requests/{id}/messages`, `PATCH /v1/requests/{id}/status` | 🟠 | ✅ Hecho |
| 19 | Botón "Nueva solicitud" en dashboard | En `/dashboard/requests` con formulario de título + descripción | 🟢 | ✅ Hecho |
| 20 | Vista de mis solicitudes (`/dashboard/requests`) | Lista propia con estado, hilo de mensajes, respuesta de seguimiento | 🟡 | ✅ Hecho |
| 21 | Bandeja de solicitudes en Studio (`/studio/requests`) | Vista completa con filtros; hilo por solicitud; cambio de estado | 🟡 | ✅ Hecho |
| 22 | Notificación por email al responder | Email vía Resend al autor cuando `national_admin` responde; template `request_reply.html`; fire-and-forget con `BackgroundTasks` | 🟡 | ✅ Hecho |

> **Nota de diseño:** el hilo es simple e intencional — sin attachments, sin markdown, sin menciones. El objetivo es dar un canal rápido de "me falta X, ¿puedes agregarlo?" sin convertirse en un Slack interno. Los mensajes no se purgan (son evidencia operativa); solo el `audit_log` tiene TTL de 90 días.

---

---

#### Refactor arquitectural — `/studio` → `/dashboard` + nuevo `/studio` para superadmin

> **Decisión de diseño (post-Fase 5):** `/studio` es para el `superadmin` de plataforma, no para el `national_admin`. Todo lo construido en `/studio` para national_admin debe moverse a `/dashboard` con guards por `center_role`. El `/studio` real tendrá contenido diferente para el dueño de la aplicación.

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 31 | Mover rutas de national_admin a `/dashboard` | `/dashboard/admin/users`, `/dashboard/admin/audit`; sidebar sección "Administración" solo para national_admin | 🟠 | ✅ Hecho |
| 32 | Sidebar del dashboard — sección Administración | `Sidebar.tsx` sección "Administración" visible solo para `national_admin`: Usuarios, Auditoría | 🟡 | ✅ Hecho |
| 33 | Reconstruir `StudioSidebar.tsx` para superadmin | Nuevo sidebar: Métricas, Usuarios, Auditoría, Configuración; link "← Dashboard" | 🟡 | ✅ Hecho |
| 34 | Nuevo layout `/studio` para superadmin | Guard `platformRole === "superadmin"`; sidebar propio | 🟡 | ✅ Hecho |
| 35 | `/studio` hub — métricas de plataforma | Placeholders con accesos rápidos (Fase 5 pendiente real) | 🟡 | ✅ Hecho |
| 36 | `/studio/users` — gestión de plataforma | Placeholder (Fase 5 pendiente) | 🟠 | ✅ Hecho |
| 37 | `/studio/audit` — auditoría de plataforma | Placeholder (Fase 5 pendiente) | 🟡 | ✅ Hecho |
| 38 | `/studio/settings` — configuración del sistema | Placeholder (Fase 5 pendiente) | 🟠 | ✅ Hecho |

---

#### Centros de demostración (2026-12-17)

> Un centro de pruebas era todo el inventario del panel público "qué falta". Sus datos sirven para capturas y para el video de demostración, así que no se borran: se marcan.

| # | Tarea | Descripción | Complejidad | Estado |
|---|-------|-------------|-------------|--------|
| 40 | Marcar un centro como de demostración desde `/studio/centers` | `centers.is_demo` (migración 054, `false` por defecto). Regla única en `app/repositories/demo_centers.py`: toda consulta que cruza centros (panel público, páginas de campaña, agregado nacional, reportes sin centro, resumen y emparejamiento de IA, lista pública de centros para donar) deja fuera a los de demostración; la vista de un centro sobre sí mismo no cambia. `GET`/`PATCH /v1/studio/centers` solo para superadmin, con bitácora (`CENTER_DEMO_UPDATED`) y limpieza de las llaves de caché que cruzan centros. Insignia "Demo" en `/dashboard/centers` | 🟡 | ✅ Hecho |
| 41 | Métricas del inicio de `/studio` | Las tarjetas leían `active_centers`, `total_centers` y `total_boxes` en la raíz de `GET /v1/dashboard/national`, que los devuelve dentro de `totals` (y `total_centers` no existe), así que salían en blanco. Ahora la lectura vive en `src/lib/studio-stats.ts` con su prueba: centros activos, cajas selladas, envíos despachados y categorías con inventario. | 🟢 | ✅ Done (2026-12-17) |
| 42 | Ficha pública de campaña y su listado | `GET /v1/public/campaigns/{slug}` exige `is_public`, igual que el listado y el sitemap: una campaña interna con slug ya no se abre adivinando la dirección. `GET /v1/public/campaigns` serializaba el `id` (UUID) con `json.dumps` y habría dado 500 con la primera campaña pública, tumbando el sitemap y la elección de campaña al donar. Pruebas en `tests/test_public_campaign_visibility.py`. | 🟢 | ✅ Done (2026-12-17) |
| 43 | Ninguna donación en línea apunta a un centro de demostración | El formulario de `/donar` ya solo ofrecía centros activos y no de demostración, pero `POST /v1/public/donations` aceptaba cualquier `intended_center_id`: uno de demostración se guardaba como si fuera ayuda real y uno inexistente terminaba en un 500 por la llave foránea. `CenterRepository.accepts_public_donations` aplica la misma regla que la lista pública y el servicio responde 422 `CENTER_NOT_AVAILABLE`, igual en los tres casos. | 🟢 | ✅ Done |
| 44 | Quitar un código de barras o un alias del catálogo ya no reporta error | Esos `DELETE` responden 204 sin cuerpo y `apiFetch` intentaba leerlo como JSON: la acción mostraba un error aunque el borrado sí se hubiera hecho. `apiFetch` trata 204 y 205 como éxito sin cuerpo; arregla también marcar como leído un hilo de mensajes. | 🟢 | ✅ Done |
| 45 | El editor de prioridades muestra lo guardado al recargar | La lectura `GET /v1/campaigns/{id}/priorities` no declaraba `Cache-Control` y, al recargar justo después de guardar, podía verse el nivel anterior unos segundos. El backend responde `no-store` y el proxy de Next lee con `cache: "no-store"` y responde `private, no-store`. | 🟢 | ✅ Done |

---

> **Decisiones de diseño:**
> - `audit_log.metadata` usa JSONB para capturar contexto variable sin alterar el esquema (ej. `{"from_status": "OPEN", "to_status": "CLOSED"}`).
> - La purga a 90 días se elige como balance entre valor de auditoría y costo de almacenamiento; configurable vía env `AUDIT_RETENTION_DAYS` o tabla `system_settings`.
> - `/studio` = superadmin de plataforma. `/dashboard` con sección "Administración" = national_admin. Coordinadores y volunteers nunca ven rutas admin.
> - "Reiniciar contraseña" (superadmin, national_admin, coordinator) es el mismo mecanismo que "Reinvitar" — genera clave temporal y envía email. El botón se llama igual en todos los user managers.
