# Fase 35 — Auditoría de seguridad de diciembre de 2026

> La última revisión de seguridad completa fue la Fase 10, en julio de 2026.
> Desde entonces entraron veinte fases: pre-registro de donantes, invitaciones
> por enlace, IA asistida, captura sin conexión, recepción de envíos, centros de
> demostración y el sitio en tres idiomas. Esta fase recoge lo que encontró una
> revisión nueva del backend completo y de los puntos del frontend que reciben
> sus datos.
>
> No hubo hallazgos críticos: ninguna ruta entrega una sesión sin credenciales y
> el aislamiento entre centros en la capa de aplicación aguantó en todos los
> endpoints. Los hallazgos de prioridad alta estaban en la gestión de sesiones,
> en los roles dentro de un mismo centro y en capas de respaldo que se creían
> activas.

---

## Decisiones

1. **Solo un token de acceso abre la API.** El token parcial del segundo factor
   se firma con la misma llave que el de acceso. Desde esta fase, los tokens de
   acceso declaran `typ: "access"` y todo lugar que lee un token
   (`get_current_user`, el contexto de RLS) rechaza cualquier otro tipo. Los
   tokens emitidos antes no traen `typ`; se aceptan mientras no lleven `scope`,
   para que desplegar no cierre ninguna sesión. Ver `app/utils/access_token.py`.
2. **Cambiar la contraseña cierra las demás sesiones.** Cambiarla, restablecerla,
   que una administración la reinicie o desactivar la cuenta revoca los refresh
   tokens y sube `users.token_version`, que viaja en cada token de acceso (`tv`).
   Un token con otra versión deja de valer en ese momento, sin esperar a que
   caduque. Un solo punto lo hace: `app/services/session_revocation.py`.
3. **La coordinación gestiona solo voluntariado,** también al dar de alta y al
   reiniciar contraseñas, no solo al activar o desactivar. La regla vive en
   `manageable_center_roles` (`app/services/user_admin_scope.py`). No es una
   cuestión de jerarquía: la revisión de riesgo de la Fase 20 depende de que una
   persona no pueda tener dos cuentas de coordinación.
4. **El JSON-LD se escapa siempre.** Lleva textos que escriben personas (nombre y
   descripción de una campaña) y va dentro de un `<script>`. Se serializa con
   `src/lib/json-ld.ts`, que escapa los caracteres que podrían cerrar el script.
5. **RLS se fija en cada transacción.** El centro para las políticas se aplicaba
   una sola vez por petición y se perdía tras el primer `commit`. Ahora se
   aplica al empezar cada transacción (evento `after_begin`). Al arrancar, la
   aplicación avisa si el rol de la base se salta RLS: en ese caso las políticas
   existen pero no filtran nada.
6. **La IP del visitante viaja firmada desde el servidor de Next.** Las llamadas
   del servidor de Next llegan con la IP de salida de Vercel, la misma para todos.
   El servidor manda ahora la del visitante en `X-Client-IP`, firmada con
   `INTERNAL_API_SECRET`; sin la firma correcta, el backend la ignora. Solo se
   firma en escrituras, porque leer la petición vuelve dinámica la ruta y las
   páginas públicas se sirven estáticas. IPv6 se limita por /64.

---

## Tareas

| # | Tarea | Prioridad | Estado |
|---|-------|-----------|--------|
| 1 | El token parcial del segundo factor no abre la API | 🔴 Alta | ✅ |
| 2 | Cambiar, restablecer o reiniciar la contraseña, o desactivar la cuenta, cierra todas las sesiones (`token_version` + revocación de refresh tokens) | 🔴 Alta | ✅ |
| 3 | La coordinación da de alta y reinicia solo voluntariado; el formulario del equipo ya no ofrece otro rol | 🔴 Alta | ✅ |
| 4 | JSON-LD escapado dentro de `<script>`; topes de longitud para nombre y descripción de campaña | 🔴 Alta | ✅ |
| 5 | El centro de RLS se aplica en cada transacción; aviso al arrancar si el rol de la base se salta RLS | 🔴 Alta | ✅ |
| 6 | Rol de aplicación propio en producción, sin superusuario ni `BYPASSRLS` y sin ser dueño de las tablas; las migraciones siguen con el rol dueño. Probar antes contra un Postgres con RLS activo: hay lecturas legítimas entre centros (transferencias, donaciones dirigidas a otro centro) | 🔴 Alta | ⬜ |
| 7 | Políticas de RLS para las tablas con centro creadas después de la migración 016, empezando por las que guardan datos de donantes | 🔴 Alta | ⬜ |
| 8 | IP del visitante firmada en las llamadas del servidor de Next; límite de IPv6 por /64 | 🔴 Alta | ✅ |
| 9 | Definir `INTERNAL_API_SECRET` en Vercel con el mismo valor que en Railway (activa la tarea 8) | 🔴 Alta | ✅ 2026-12-26: copiado de Railway sin exponerlo y frontend de producción redesplegado |
| 10 | Los tokens de restablecimiento de contraseña se guardan con hash, como los demás | 🟢 Baja | ✅ |
| 11 | Dar de alta un segundo factor cuando ya hay uno activo exige el factor actual | 🟡 Media | ⬜ |
| 12 | `must_change_password` se aplica en el servidor y la contraseña temporal caduca; la contraseña que elige Studio pasa la misma política | 🟡 Media | ⬜ |
| 13 | Cerrar el registro público heredado del boilerplate sin romper el contrato de `/v1`, y purgar las cuentas que nunca se verificaron | 🟡 Media | ⬜ |
| 14 | Cantidades y pesos de caja positivos y con tope, en el esquema y con `CHECK` en la base | 🟡 Media | ⬜ |
| 15 | Escape de fórmulas en todos los XLSX y CSV exportados | 🟡 Media | ⬜ |
| 16 | Verificación de Turnstile también en el backend para las escrituras públicas, y una espera por destinatario antes de reenviar un correo | 🟡 Media | ⬜ |
| 17 | Ni datos personales ni tokens en alertas, Sentry y logs de acceso | 🟡 Media | ⬜ |
| 18 | Plazo de conservación, purga y fila en el aviso de privacidad para las solicitudes de centro | 🟡 Media | ⬜ |
| 19 | El webhook de correo verifica la firma antes de abrir una sesión de base | 🟡 Media | ⬜ |
| 20 | Lote de higiene: respuestas de login uniformes, endurecimiento de TOTP, arranque que falle sin `ENCRYPTION_KEY`, listados que usan `tenant_scope`, adjuntos solo en hilos con acceso, ficha pública por QR más corta, contenedor sin root y CI con permisos mínimos | 🟢 Baja | ⬜ |

**Decisión pendiente:** si la administración nacional gestiona solo los centros
de su país. Las invitaciones y solicitudes ya lo limitan por país; Studio y el
alta de usuarios en un centro no. `CLAUDE.md` dice "cualquier centro". Hay que
elegir una regla y aplicarla en un solo lugar.

---

## Verificación

- Pruebas nuevas: `tests/test_session_security.py`,
  `tests/tenant/test_center_role_assignment.py`,
  `tests/test_client_ip_forwarding.py`, `tests/test_campaign_text_limits.py`,
  `tests/test_rls_check.py`, y en el frontend `json-ld-escaping.test.ts` y
  `backend-origin-auth.test.ts`.
- `tests/test_postgres_driver.py` comprueba contra un Postgres real que el
  centro de RLS sobrevive a un `commit` y no se filtra a la conexión siguiente.
