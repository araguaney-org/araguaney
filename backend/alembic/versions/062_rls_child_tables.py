"""Row-Level Security en las tablas que cuelgan de las cuatro con centro

La migración 060 dejó la política en `boxes`, `intakes`, `pallets` y `shipments`.
Lo que cuelga de ellas seguía abierto a cualquier sesión: los eventos de una caja,
la recepción y los incidentes de un envío, las revisiones de riesgo, las reservas
de código y las transferencias (Fase 36, tarea 8).

Tres formas, todas con los mismos valores explícitos de la 060 (`*` todo, un UUID
ese centro, vacío o sin valor nada):

- **Con centro propio** (`risk_reviews`, `box_code_reservations`): igual que la 060.
- **Transferencias**: las ve el origen y el destino.
- **Hijas** (eventos, recepción, incidentes, partidas y eventos de transferencia):
  se ve la fila si se ve su padre. El `EXISTS` sobre el padre pasa por la política
  del padre, así que la regla vive en un solo lugar y una caja que cambia de
  centro se lleva su historial. Con `*` no se consulta al padre.

Lo que cruza centros por diseño (crear, ver y recibir una transferencia) ya corre
dentro de `all_centers` desde la 060; las rutas públicas, el worker y los scripts
ven todo de forma explícita.

Revision ID: 062
Revises: 061
"""

from alembic import op

revision = "062"
down_revision = "061"
branch_labels = None
depends_on = None

_SETTING = "current_setting('app.current_center_id', true)"
_UUID_PATTERN = "'^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'"


def _scoped(condition: str) -> str:
    return f"""
    CASE
        WHEN {_SETTING} = '*' THEN true
        WHEN {_SETTING} ~ {_UUID_PATTERN} THEN {condition}
        ELSE false
    END
"""


_OWN_CENTER = f"center_id = ({_SETTING})::uuid"
_EITHER_END = f"({_SETTING})::uuid IN (from_center_id, to_center_id)"

# tabla -> condición cuando el valor es un UUID
POLICIES: dict[str, str] = {
    "risk_reviews": _OWN_CENTER,
    "box_code_reservations": _OWN_CENTER,
    "transfers": _EITHER_END,
    "box_events": "EXISTS (SELECT 1 FROM boxes p WHERE p.id = box_events.box_id)",
    "pallet_events": "EXISTS (SELECT 1 FROM pallets p WHERE p.id = pallet_events.pallet_id)",
    "shipment_events": "EXISTS (SELECT 1 FROM shipments p WHERE p.id = shipment_events.shipment_id)",
    "shipment_receptions": "EXISTS (SELECT 1 FROM shipments p WHERE p.id = shipment_receptions.shipment_id)",
    "incidents": "EXISTS (SELECT 1 FROM shipments p WHERE p.id = incidents.shipment_id)",
    "reception_lines": (
        "EXISTS (SELECT 1 FROM shipment_receptions p WHERE p.id = reception_lines.reception_id)"
    ),
    "reception_pallet_weights": (
        "EXISTS (SELECT 1 FROM shipment_receptions p WHERE p.id = reception_pallet_weights.reception_id)"
    ),
    "transfer_items": "EXISTS (SELECT 1 FROM transfers p WHERE p.id = transfer_items.transfer_id)",
    "transfer_events": "EXISTS (SELECT 1 FROM transfers p WHERE p.id = transfer_events.transfer_id)",
}


def upgrade() -> None:
    # Activar RLS toma un candado exclusivo en cada tabla hasta el final de la
    # migración. Si una consulta larga lo retiene, mejor fallar rápido (el
    # contenedor reintenta) que dejar en espera todo lo que llega detrás.
    op.execute("SET LOCAL lock_timeout = '5s'")
    for table, condition in POLICIES.items():
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
        op.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY")
        op.execute(f"DROP POLICY IF EXISTS tenant_isolation ON {table}")
        op.execute(f"CREATE POLICY tenant_isolation ON {table} USING ({_scoped(condition)})")


def downgrade() -> None:
    for table in reversed(list(POLICIES)):
        op.execute(f"DROP POLICY IF EXISTS tenant_isolation ON {table}")
        op.execute(f"ALTER TABLE {table} NO FORCE ROW LEVEL SECURITY")
        op.execute(f"ALTER TABLE {table} DISABLE ROW LEVEL SECURITY")
