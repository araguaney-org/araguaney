# Fase 31 — Entrar a un centro con un enlace o un QR

> El registro de **centros** ya es público con aprobación (Fase 14). Lo que
> faltaba era la entrada del **voluntariado** a un centro que ya existe: hasta
> ahora la coordinación capturaba los correos uno por uno, y eso no escala el
> día en que llegan cuarenta personas a ayudar.
>
> Abrir el registro libre se evaluó y se descartó: centros falsos con la marca,
> datos de donantes al alcance de cualquiera, cuentas vacías, abuso del correo
> saliente y una moderación que nadie puede sostener. La alternativa es que cada
> centro reparta su propio enlace (o lo imprima como QR) y decida quién entra.

---

## Decisiones de dominio

1. **El enlace solo da voluntariado.** No hay rol configurable: un enlace se
   reenvía y un QR lo fotografía cualquiera. Para sumar coordinación sigue
   existiendo la invitación nominal desde Equipo.
2. **La solicitud es la cuarentena**, igual que en la Fase 14. La cuenta nace
   al confirmar el correo y, si la invitación lo pide (el valor por defecto), al
   aprobarla la coordinación. Mientras tanto no hay sesión posible ni nada del
   centro a la vista, y una solicitud abandonada no deja una cuenta vacía.
3. **Un enlace inservible responde igual que uno inventado.** Vencido, revocado
   o agotado: el mismo 404. Distinguirlos le diría a quien prueba tokens cuáles
   existieron.
4. **Del token solo se guarda el hash.** Se muestra una vez, al crearlo, con su
   QR listo para imprimir. Quien lo pierda lo revoca y crea otro.
5. **Los usos se gastan al confirmar el correo**, no al enviar el formulario. Si
   contaran los envíos, cualquiera agotaría el enlace de un centro sin tener un
   solo correo real.
6. **La contraseña se elige al confirmar el correo**, no en el formulario
   público. Si se eligiera antes, cualquiera con un enlace podría escribir el
   correo de otra persona con una contraseña propia y, en cuanto esa persona
   confirmara, tendría la llave de su cuenta. Por lo mismo, reenviar el
   formulario con un correo ya en espera no reescribe nada: solo manda un enlace
   nuevo al mismo buzón.
7. **El token viaja en el cuerpo de la petición a la API, nunca en su URL.** Una
   URL queda escrita en cada registro de acceso por el que pasa.
8. **Quién administra la entrada:** la coordinación del propio centro, la
   administración nacional de los centros de su país y superadmin.

## Tareas

### Backend

| # | Tarea | Descripción | Prioridad | Estado |
|---|-------|-------------|-----------|--------|
| 1 | Modelos + migración `051` | `center_invites` (hash del token, vencimiento, tope de usos, aprobación, revocación) y `center_join_requests` (la persona que espera, con CHECK de estado). Reversible. | 🔴 | ✅ Done |
| 2 | Repositorios | Búsqueda por hash, alcance por centro, uso atómico (`UPDATE … WHERE` que no deja ganar a dos confirmaciones sobre el último uso), purga. | 🟠 | ✅ Done |
| 3 | `CenterInviteService` | Crear/listar/revocar, consultar el enlace, solicitar, confirmar (crea la cuenta si el enlace no pide aprobación), aprobar y rechazar. Permisos por centro y país. | 🔴 | ✅ Done |
| 4 | Esquemas | Sin campo de rol. Misma regla de contraseña que el registro. Vigencia acotada. | 🟠 | ✅ Done |
| 5 | Rutas públicas | `POST /v1/public/center-invites/lookup`, `…/accept`, `POST /v1/public/center-join-requests/confirm` (aquí llega la contraseña). Turnstile en el proxy de Next, límite de tasa en la API, nunca cacheadas. | 🔴 | ✅ Done |
| 6 | Rutas de coordinación | `/v1/centers/{id}/invites` (crear, listar, revocar) y `/v1/centers/{id}/join-requests` (listar, aprobar, rechazar). | 🟠 | ✅ Done |
| 7 | Auditoría | `CENTER_INVITE_CREATED/_REVOKED`, `CENTER_JOIN_REQUESTED/_EMAIL_VERIFIED/_APPROVED/_REJECTED`. | 🟡 | ✅ Done |
| 8 | Correos | Confirmación, aviso a la coordinación (o a quien revisa el país si el centro no tiene coordinación activa), aprobación y rechazo. | 🟡 | ✅ Done |
| 9 | Purga de solicitudes | Cron diario con latido y promesa: sin confirmar a los 7 días, cerradas a los 30. Las que esperan revisión no se purgan. | 🟠 | ✅ Done |
| 10 | Pruebas | Contra SQLite real: permisos, hash, respuesta indistinguible, cuarentena, usos al confirmar, revocación en vuelo, revisión, auditoría, purga. | 🔴 | ✅ Done |

### Frontend

| # | Tarea | Descripción | Prioridad | Estado |
|---|-------|-------------|-----------|--------|
| 11 | Página `/unirse` (+ `/en/join`) | Lee el enlace, muestra el nombre del centro y el formulario (nombre, correo, términos, Turnstile). `noindex`, sin Referer, fuera del sitemap. | 🔴 | ✅ Done |
| 12 | Página `/unirse/confirmar` | La persona elige su contraseña y confirma con un botón: un filtro de correo que abre el enlace no confirma por nadie. | 🟠 | ✅ Done |
| 13 | Panel `/dashboard/team/invitaciones` | Solicitudes por aprobar, crear enlace con su QR imprimible (se muestra una vez), lista con estado y revocación. Acceso desde Equipo. | 🔴 | ✅ Done |
| 14 | i18n ES/EN | Diccionario del panel y textos de las páginas públicas. | 🟡 | ✅ Done |
| 15 | Manual del módulo (ES/EN) | `/dashboard/ayuda/invitaciones`. | 🟢 | ✅ Done |

### Docs y clientes

| # | Tarea | Descripción | Prioridad | Estado |
|---|-------|-------------|-----------|--------|
| 16 | Contrato para la app nativa | Avisar a `araguaney-app` las rutas y los códigos de error una vez en producción, para su pantalla. | 🟡 | ✅ Done |
| 18 | Enlaces sin vencimiento | `expires_in_days: null` crea un enlace que vale hasta que lo desactiven. Solo con aprobación: la regla vive en el servicio y en un CHECK de la base (migración `052`). Omitir el campo conserva el valor por defecto. | 🟠 | ✅ Done |
| 19 | Desactivar y reactivar el mismo enlace | `POST /v1/centers/{id}/invites/{invite_id}/reactivate`: mismo token, mismo QR. Si lo desactivó un rol superior, solo ese nivel lo reactiva. Un enlace vencido o agotado no se reactiva (409 `INVITE_EXPIRED` / `INVITE_EXHAUSTED`). | 🟠 | ✅ Done |
| 20 | Desactivar y reactivar miembros desde la coordinación | `POST /v1/centers/{id}/users/{user_id}/deactivate` y `/activate`. Nunca uno mismo, solo hacia abajo (coordinación → voluntariado; nacional → voluntariado y coordinación de su país), cuentas de plataforma fuera de alcance. Desactivar revoca las sesiones de refresco. Nadie deshace lo que decidió un rol superior: `users.deactivated_by` (migración `052`) y `revoked_by` del enlace lo registran, y la reactivación responde 403 `DECIDED_BY_HIGHER_ROLE`. Auditado. | 🔴 | ✅ Done |
| 17 | Aviso de privacidad | Declarar el plazo de conservación de las solicitudes para unirse a un centro. El dato es el mismo que el de una cuenta, pero el plazo es nuevo y el texto legal no se cambia sin revisión. | 🟠 | ⏳ Pendiente |

---

## Definition of Done (fase)

- Reglas de negocio cubiertas por pruebas (pytest).
- Acceso por centro y país; ninguna solicitud se ve ni se decide desde otro centro.
- Rutas públicas con límite de tasa y Turnstile, nunca cacheadas.
- Cada paso escribe su evento de auditoría.
- Migración `051` reversible.
- El cron nuevo avisa cuando falla y declara su ventana de latido.
- Contrato `/v1` solo aditivo.
