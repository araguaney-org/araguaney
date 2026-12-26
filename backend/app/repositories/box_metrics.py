"""Qué cajas cuentan en las métricas de un centro.

Una caja cuenta donde está: en `Box.center_id`. Dos reglas encima de eso:

- **Los centros de demostración no cuentan** en las cifras que cruzan centros
  (`center_scope_conditions`, app/repositories/demo_centers.py).
- **Una caja en tránsito no cuenta en ningún centro** (Fase 36, tarea 6). Desde
  que el origen despacha una transferencia hasta que el destino la recibe, la
  caja va en el camión: ya salió del anaquel del origen y todavía no llega al del
  destino. Al recibirla, `Box.center_id` pasa al destino y cuenta ahí. Las cajas
  en tránsito se cuentan aparte (`boxes_in_transit`).

Toda consulta de métricas sobre cajas usa `box_metric_conditions`, no las dos
reglas por separado: una consulta nueva que olvide la segunda volvería a contar
dos veces lo que va en camino.
"""

from uuid import UUID

from sqlalchemy import exists, select
from sqlalchemy.sql.elements import ColumnElement

from app.models.box import Box
from app.models.transfer import Transfer, TransferItem
from app.repositories.demo_centers import center_scope_conditions


def in_transit() -> ColumnElement[bool]:
    """La caja va en una transferencia despachada y todavía no recibida."""
    return exists(
        select(TransferItem.id)
        .join(Transfer, Transfer.id == TransferItem.transfer_id)
        .where(TransferItem.box_id == Box.id, Transfer.status == "IN_TRANSIT")
    )


def box_metric_conditions(center_id: UUID | None) -> list[ColumnElement[bool]]:
    """Las cajas que cuentan para `center_id` (o para el agregado sin centro)."""
    return [*center_scope_conditions(Box.center_id, center_id), ~in_transit()]
