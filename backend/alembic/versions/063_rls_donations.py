"""Row-Level Security en donantes y donaciones

Última pieza de la Fase 36 (tarea 9). Los mismos valores explícitos de la 060
(`*` todo, un UUID ese centro, vacío o sin valor nada):

- **Donaciones**: las ve el centro que la recibió y el que la persona eligió.
  Elegir es intención, no destino, así que son dos columnas. El centro elegido
  no ve una donación sin confirmar ni una que expiró: ahí el donante todavía no
  dio su correo por bueno, y la purga la va a borrar.
- **Renglones, fotos y eventos de una donación**: se ven si se ve la donación,
  como las hijas de la 062.
- **Donantes**: el centro que lo capturó (`center_id`), y el de cualquier
  donación suya que ese centro vea. Así un donante de autoservicio, que no tiene
  centro, lo ve quien eligió o recibió su donación, y nadie más. La consulta a
  `donations` pasa por la política de `donations`, que no mira a `donors`: no
  hay ciclo.

Recibir una donación cruza centros por diseño: cualquier centro puede escanear
el código, no solo el que la persona eligió. Esa búsqueda por código exacto, y
lo que se hace con ella, corre dentro de `all_centers` en la aplicación
(`DonationRepository.find_by_code_any_center`). Las rutas públicas (el
formulario, el enlace de gestión, la ficha del QR), el worker y la purga ven
todo de forma explícita.

Revision ID: 063
Revises: 062
"""

from alembic import op

revision = "063"
down_revision = "062"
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


# tabla -> condición cuando el valor es un UUID.
POLICIES: dict[str, str] = {
    "donations": (
        f"received_center_id = ({_SETTING})::uuid "
        f"OR (intended_center_id = ({_SETTING})::uuid "
        "AND status NOT IN ('PENDING_EMAIL', 'EXPIRED'))"
    ),
    "donation_items": "EXISTS (SELECT 1 FROM donations p WHERE p.id = donation_items.donation_id)",
    "donation_photos": "EXISTS (SELECT 1 FROM donations p WHERE p.id = donation_photos.donation_id)",
    "donation_events": "EXISTS (SELECT 1 FROM donations p WHERE p.id = donation_events.donation_id)",
    "donors": (
        f"center_id = ({_SETTING})::uuid "
        "OR EXISTS (SELECT 1 FROM donations d WHERE d.donor_id = donors.id)"
    ),
}


def upgrade() -> None:
    # Mismo motivo que en la 062: mejor fallar rápido que formar una cola detrás
    # de los candados exclusivos.
    op.execute("SET LOCAL lock_timeout = '5s'")
    for table, condition in POLICIES.items():
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
        op.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY")
        op.execute(f"DROP POLICY IF EXISTS tenant_isolation ON {table}")
        op.execute(f"CREATE POLICY tenant_isolation ON {table} USING ({_scoped(condition)})")


def downgrade() -> None:
    op.execute("SET LOCAL lock_timeout = '5s'")
    for table in reversed(list(POLICIES)):
        op.execute(f"DROP POLICY IF EXISTS tenant_isolation ON {table}")
        op.execute(f"ALTER TABLE {table} NO FORCE ROW LEVEL SECURITY")
        op.execute(f"ALTER TABLE {table} DISABLE ROW LEVEL SECURITY")
