# Fase 37 — La administración nacional ve todo y opera lo suyo

> La auditoría de diciembre de 2026 (Fase 35) dejó una decisión pendiente: el
> alcance por país de la administración nacional era inconsistente. Las
> invitaciones, las solicitudes de unión y activar o desactivar cuentas lo
> limitaban al país de quien administra; Studio, el alta de gente en un centro,
> crear y editar centros, capturar y despachar no. Una administración de un país
> no podía generar un enlace de invitación para un centro de otro, pero sí darle
> de alta una cuenta de coordinación directamente.
>
> Revisado con la operación: puede haber muchas administraciones nacionales, y
> cada una lleva distintos centros. Es raro que una sola gestione un país
> entero. Todas deben poder ver todo, y cada una operar solo lo suyo.

---

## Decisiones

1. **Ver es para todas; operar, por asignación.** Toda la administración nacional
   ve el detalle de cualquier centro (cajas, envíos, revisiones, equipo). Solo
   opera los centros que tiene asignados: dar de alta gente, invitar, activar o
   desactivar cuentas, capturar, armar tarimas y envíos, registrar hitos,
   recepciones e incidentes, editar los datos del centro.
2. **Asignación, no "quien lo creó".** Los centros no guardaban quién los creó, y
   la gente se va: un centro cuyo único dueño posible dejó el proyecto quedaría
   sin nadie que lo opere. Un centro puede llevarlo más de una persona
   (`center_managers`, migración 064). Quien crea un centro, o aprueba su
   solicitud, queda asignado.
3. **Asignan la plataforma y quien ya lleva el centro.** Nadie se asigna solo a un
   centro ajeno: esa es justo la puerta que la asignación cierra. Un centro no se
   queda sin responsables por decisión de quien se va; solo la plataforma puede
   dejarlo así.
4. **Se agrega por correo y se ve solo el nombre.** La administración nacional no
   lista a sus pares (Fase 35): una lista de cuentas con poder es el primer paso
   para atacarlas. Quien quiere sumar a alguien ya sabe su correo, y "no existe" y
   "no es administración nacional" dan el mismo error.
5. **Un candado, no sesenta revisiones.** Más de sesenta rutas escriben. La
   revisión vive en un solo lugar, igual que RLS: antes de cada `flush`, cada fila
   que se crea, cambia o borra se mira contra los centros asignados
   (`app/utils/write_scope.py`). Una fila hija es del centro de su padre, así que
   un hito o un incidente sobre el envío de otro centro tampoco pasa. Lo activa
   `get_current_user`, solo para la administración nacional.
6. **El país solo reparte solicitudes.** Sigue decidiendo a quién le llegan las
   solicitudes de centros nuevos y quién las revisa. Toda administración nacional
   lleva país: sin él, antes significaba "todos los países", y eso nadie lo había
   decidido.

---

## Tareas

| # | Tarea | Prioridad | Estado |
|---|-------|-----------|--------|
| 1 | Tabla `center_managers` (migración 064), sembrada con cada administración nacional existente en cada centro existente, para que nadie pierda nada el día del cambio | 🔴 Alta | ✅ |
| 2 | Una sola regla de "puede operar este centro" (`center_scope.writable_center_ids`) y un candado antes de cada `flush` que la hace cumplir en todas las escrituras de la administración nacional | 🔴 Alta | ✅ Incluye filas hijas (eventos, recepciones, incidentes, partidas de transferencia y de donación) y mover una cuenta desde un centro ajeno |
| 3 | Invitaciones, solicitudes de unión y activar o desactivar cuentas pasan de "su país" a "sus centros asignados" | 🔴 Alta | ✅ |
| 4 | Quien crea un centro o aprueba su solicitud queda asignado | 🔴 Alta | ✅ |
| 5 | Ver, agregar y quitar responsables: `/v1/centers/{id}/managers` para la administración nacional y `/v1/studio/centers/{id}/managers` para la plataforma; agregar por correo; el último responsable no se quita salvo desde la plataforma | 🔴 Alta | ✅ |
| 6 | La lista de centros deja de filtrar por el país de quien consulta y marca en cada uno si lo opera (`can_manage`) | 🟡 Media | ✅ Cambio aditivo en `/v1` |
| 7 | Toda administración nacional lleva país: Studio lo exige al crearla o editarla; las dos cuentas sin país en producción quedaron en MX | 🟡 Media | ✅ Las cuentas, 2026-12-29 |
| 8 | Panel: responsables en Centros y en Studio; los centros sin asignar se ven como solo lectura en Centros y Equipo; los selectores para crear (captura, tarimas, envíos, invitaciones) ofrecen solo los centros asignados | 🟡 Media | ✅ |

---

## Verificación

- `tests/tenant/test_center_assignment.py`, con la aplicación real y tokens reales:
  una administración que lleva solo un centro lo ve todo, opera el suyo y recibe
  `CENTER_NOT_ASSIGNED` al editar, dar de alta gente o abrir una tarima en el
  otro; un centro nuevo es de quien lo crea; asignar por correo, el último
  responsable y la puerta de Studio.
- `frontend/src/lib/__tests__/center-access.test.ts`: qué centros se ofrecen como
  destino y qué mensaje corresponde a cada error.
