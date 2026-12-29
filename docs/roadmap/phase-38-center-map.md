# Fase 38 — Mapa de centros: toda la red de un vistazo

> Con la Fase 37, cada administración nacional ve todos los centros y opera los
> que tiene asignados. Para entender la red había que recorrer dos pantallas:
> Centros, una tabla con un renglón por centro, y Equipo, que enseña la gente de
> un solo centro a la vez. No había forma de ver de un vistazo qué centros no
> tienen responsable, cuáles se quedaron sin coordinación o quién trabaja dónde.

---

## Decisiones

1. **Solo consulta.** El mapa no cambia nada. Operar un centro sigue en Centros
   y en Equipo, que ya aplican sus propias reglas; una segunda puerta para
   escribir sería una segunda versión de esas reglas.
2. **Cajas agrupadas por país, no un árbol.** Un organigrama de arriba hacia
   abajo se vuelve muy ancho con muchos centros. Cada caja lleva el estado del
   centro, si lo llevas tú o es «Solo lectura», sus responsables, su
   coordinación y su voluntariado.
3. **Se enseñan todos los centros, con los tuyos marcados.** Es la regla de la
   Fase 37 (ver todo, operar lo asignado), con un filtro «Solo los míos».
4. **De cada persona, solo nombre, rol y si está activa.** Ni correos ni
   teléfonos: es una vista para entender la estructura, y juntar los datos de
   contacto de toda la red en una pantalla no se justifica. El detalle sigue en
   Equipo.
5. **Una sola llamada.** `GET /v1/centers/map` trae centros, responsables y gente
   en tres consultas, sin importar cuántos centros haya. El servidor decide el
   orden (país, centro, rol, nombre) para que una futura app nativa enseñe lo
   mismo.

**Límite conocido.** La respuesta trae a toda la gente de todos los centros, sin
paginar. Con la red de hoy es poco; si un día son miles de personas, conviene
devolver conteos por centro y cargar los nombres al desplegar cada caja.

---

## Tareas

| # | Tarea | Prioridad | Estado |
|---|-------|-----------|--------|
| 1 | `GET /v1/centers/map` para la administración nacional: cada centro con `can_manage`, sus responsables vigentes y su gente (nombre, rol, activa), sin datos de contacto | 🟡 Media | ✅ Ruta nueva, cambio aditivo en `/v1` |
| 2 | Pantalla `/dashboard/centers/map` en es/en/pt: resumen, filtros (míos, inactivos, búsqueda sin acentos), cajas por país, «+N más» y enlace a Equipo | 🟡 Media | ✅ |
| 3 | Equipo abre el centro que llega en `?center=<id>`, para que el enlace del mapa caiga en el centro correcto | 🟢 Baja | ✅ |
| 4 | Entrada en el menú de Administración, sin marcar «Centros» a la vez | 🟢 Baja | ✅ |
| 5 | Manual del panel (Centros, es/en/pt) y `CLAUDE.md` §6 | 🟢 Baja | ✅ |
