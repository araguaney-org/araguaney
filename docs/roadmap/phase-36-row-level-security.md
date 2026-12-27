# Fase 36 — Row-Level Security que de verdad filtra

> La Fase 10 agregó políticas de Row-Level Security como segunda capa del
> aislamiento entre centros. La auditoría de diciembre de 2026 (Fase 35) encontró
> que no filtraban nada: la aplicación se conecta a Postgres con un rol que se
> las salta. El aislamiento lo sostiene la capa de aplicación, que aguantó en toda
> la auditoría.
>
> Cambiar el rol sin preparación habría roto la operación: recibir una
> transferencia la habría marcado recibida sin mover ninguna caja, todos los
> exportes del worker habrían fallado, los escaneos de cajas de otros centros
> desde la app habrían dado 404, y la caché pública de campañas se habría podido
> envenenar. Esta fase hace la preparación y después el cambio, en ese orden.

---

## Decisiones

1. **El centro de RLS sale de la base, no del token.** `get_current_user` lo fija
   con `rls_center_for(user)` (`app/utils/rls.py`). Un claim viejo, de alguien a
   quien movieron de centro, ya no amplía ni recorta lo que ve.
2. **Valores explícitos.** `*` ve todos los centros, un UUID solo ese, y vacío o
   sin valor no ve nada. Antes el vacío significaba "ver todo", y una conexión que
   nadie configuró podía ver todo. Migración 060.
3. **Lo que no es una persona de un centro ve todo de forma explícita:** las rutas
   públicas (que nunca toman el centro del token, aunque lo traigan), el worker y
   los scripts.
4. **Lo que cruza centros por diseño se declara.** Recibir, crear y ver el detalle
   de una transferencia corren dentro de `all_centers(db)`, después de que la
   aplicación validó quién puede hacerlo.
5. **Una administración nacional nunca tiene centro.** Con uno, `tenant_scope` la
   dejaba ver todo pero RLS la habría limitado a uno. Lo exige un `CHECK` en la
   base, y Studio lo respeta.
6. **Una fila hija se ve si se ve su padre.** Eventos, recepción, incidentes y
   partidas no repiten la regla del centro: su política consulta al padre, y esa
   consulta pasa por la política del padre. Con `*` no se consulta.
7. **El código de una donación es lo que la abre.** Cualquier centro puede
   recibirla, no solo el que la persona eligió: elegir es intención, no destino
   (Fase 18). La búsqueda por código exacto cruza centros de forma declarada y
   no lista nada; una vez recibida, la donación es del centro que la recibió.
8. **Nunca en `users` ni en `ai_usage`.** Los participantes de hilos y solicitudes
   cruzan centros, y el tope de gasto de IA suma todos los centros: con RLS se
   volvería un tope por centro.

---

## Tareas

| # | Tarea | Prioridad | Estado |
|---|-------|-----------|--------|
| 1 | El centro de RLS sale de la base en `get_current_user`; rutas públicas, worker y scripts ven todo de forma explícita; se retira el middleware que lo leía del JWT | 🔴 Alta | ✅ |
| 2 | Política con valores explícitos (`*`, UUID, vacío = nada) y comparación por `uuid` que puede usar el índice (migración 060) | 🔴 Alta | ✅ |
| 3 | `CHECK` que impide una administración nacional con centro; Studio lo respeta | 🔴 Alta | ✅ |
| 4 | Recibir, crear y ver una transferencia operan sobre los dos centros con `all_centers` | 🔴 Alta | ✅ |
| 5 | Pruebas contra Postgres real con un rol sin privilegios: todo con `*`, un centro con su UUID, nada con vacío, y una inserción a otro centro rechazada | 🔴 Alta | ✅ |
| 6 | Decidir cómo cuentan en los reportes de campaña las cajas recibidas por transferencia (hoy cuelgan de la captura del centro origen) | 🟡 Media | ✅ Decidido con la operación: cuentan en el destino al recibirlas; en tránsito no cuentan en ningún centro y se muestran aparte; el origen conserva el registro. La campaña viaja con la caja (`boxes.campaign_id`, migración 061) y toda métrica usa `box_metric_conditions` |
| 7 | Rol de aplicación en producción sin superusuario, sin `BYPASSRLS` y sin ser dueño de las tablas, para el backend y el worker; las migraciones siguen con el rol dueño | 🔴 Alta | ✅ 2026-12-27. Entra por PgBouncer (verificador SCRAM, sin contraseña en claro en la configuración del pooler); solo `SELECT/INSERT/UPDATE/DELETE`, con privilegios por defecto para las tablas futuras. Ensayado antes del cambio: `*` ve todo, un UUID solo su centro, vacío nada, y mover una caja a otro centro, escribir en `alembic_version` o hacer DDL dan 42501 |
| 8 | Políticas para las tablas que cuelgan de las cuatro actuales: eventos, recepciones, incidentes, revisiones de riesgo, reservas de código y transferencias (origen o destino) | 🟡 Media | ✅ Migración 062, en 12 tablas. Las que tienen centro propio usan la misma regla; las transferencias las ven origen y destino; las hijas se ven si se ve su padre (`EXISTS` que pasa por la política del padre), así que una caja transferida se lleva su historial. Ensayada en producción dentro de una transacción revertida antes del merge |
| 9 | Donantes y donaciones, con búsquedas por código mediante funciones acotadas: cualquier centro puede recibir una donación escaneando su código | 🟡 Media | ✅ Migración 063, en 5 tablas. Una donación la ven el centro que la recibió y el que la persona eligió (este, solo una vez confirmada); renglones, fotos y eventos, si se ve la donación; un donante, el centro que lo capturó y el de cualquier donación suya que ese centro vea. Abrir y recibir por código cruzan centros dentro de `all_centers`, acotados al código exacto (`DonationService.find_for_center`), igual que el aviso por correo de un envío que lleva cajas transferidas. Ensayada en producción con datos sintéticos dentro de una transacción revertida |

---

## Operación

- `DATABASE_URL` (backend y worker) usa el rol de aplicación; `DATABASE_URL_DIRECT`, el
  rol dueño, solo para `alembic upgrade head` al arrancar.
- Una sesión que no fija centro no ve nada en las tablas con política. Un script que se
  corra a mano con la sesión de la aplicación ve todo porque `get_db`/`SessionLocal`
  fijan `*`; uno que abra su propia conexión tiene que fijarlo, o usar el rol dueño.
- Rollback: volver `DATABASE_URL` del backend al rol dueño (el worker la hereda). El aviso
  de arranque de `app/utils/rls_check.py` reaparece en el log cuando la conexión vuelve a
  saltarse RLS, y desaparece cuando no.

## Verificación

- `tests/test_postgres_driver.py`: la política contra un Postgres real con un rol
  `NOSUPERUSER NOBYPASSRLS` (las cuatro tablas con centro y las 12 de la migración
  062: dueño, destino de una transferencia, centro ajeno y vacío; las 5 de donantes
  y donaciones de la 063, y un tercer centro que abre y recibe una donación por su
  código con el servicio real), y la restricción
  de la administración nacional. El
  CI se conecta como superusuario, así que las pruebas cambian de rol dentro de
  una transacción que se revierte.
- `tests/test_rls_center.py`: qué centro le toca a cada tipo de cuenta.
