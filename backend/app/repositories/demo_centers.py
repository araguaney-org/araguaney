"""Una sola regla para los centros de demostración.

Un centro con `is_demo` opera como cualquier otro, pero no cuenta: ninguna
cifra que **cruce centros** (panel público, agregado nacional, reportes sin
centro) puede incluir sus cajas, capturas ni envíos. La vista de un centro
sobre sí mismo no cambia; si no, el centro de demostración dejaría de servir
para demostrar.

La regla vive aquí para que no se reescriba a mano en cada consulta. Es SQL
sin dialecto (`NOT EXISTS` sobre un alias), igual en SQLite y en Postgres.
"""

from __future__ import annotations

from uuid import UUID

from sqlalchemy import exists
from sqlalchemy.orm import aliased
from sqlalchemy.sql.elements import ColumnElement

from app.models.center import Center


def exclude_demo_centers(center_column) -> ColumnElement[bool]:
    """Condición: la fila no pertenece a un centro de demostración.

    Se usa `NOT EXISTS` y no `NOT IN`: con una columna nula (`outer join` sin
    caja) `NOT IN` da NULL y descarta la fila, mientras que `NOT EXISTS` la
    conserva. El alias evita que la subconsulta se correlacione con un `Center`
    que la consulta exterior ya tenga unido.
    """
    demo = aliased(Center)
    return ~exists().where(demo.id == center_column, demo.is_demo.is_(True))


def center_scope_conditions(center_column, center_id: UUID | None) -> list[ColumnElement[bool]]:
    """Condiciones de alcance para una consulta acotable a un centro.

    Con `center_id`, solo ese centro (sea o no de demostración). Sin él, la
    consulta cruza centros y deja fuera a los de demostración.
    """
    if center_id is not None:
        return [center_column == center_id]
    return [exclude_demo_centers(center_column)]


def real_centers_only() -> ColumnElement[bool]:
    """Para consultas sobre la tabla de centros: solo los que no son demo."""
    return Center.is_demo.is_(False)
