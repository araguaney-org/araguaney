"""Política de RLS con valores explícitos, y administración nacional sin centro

La política de la migración 016 leía el vacío como "ver todos los centros". Una
conexión que nadie configuró, o que conservaba el valor de una transacción
anterior, podía ver todo. Ahora (app/utils/rls.py):

- `*`: todos los centros.
- un UUID: solo ese centro.
- vacío o sin valor: nada. Falla cerrado.

La comparación es `center_id = valor::uuid`, que puede usar el índice de
`center_id`, en vez de `center_id::text = valor`. El `CASE` evalúa en orden: un
`OR` no garantiza que Postgres no intente convertir `*` a UUID.

Además, una administración nacional no puede tener centro: con uno, `tenant_scope`
la dejaba ver todo pero RLS la habría limitado a ese centro. Antes de aplicarlo
se comprobó que ninguna cuenta lo viola.

Mientras la aplicación se conecte con un rol que se salta RLS (superusuario o
BYPASSRLS), esto no cambia lo que ve nadie. Ver la Fase 36.

Revision ID: 060
Revises: 059
"""

from alembic import op

revision = "060"
down_revision = "059"
branch_labels = None
depends_on = None

_TABLES = ["boxes", "intakes", "pallets", "shipments"]
_SETTING = "current_setting('app.current_center_id', true)"
_UUID_PATTERN = "'^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'"

_POLICY = f"""
    CASE
        WHEN {_SETTING} = '*' THEN true
        WHEN {_SETTING} ~ {_UUID_PATTERN} THEN center_id = ({_SETTING})::uuid
        ELSE false
    END
"""

_OLD_POLICY = f"""
    {_SETTING} = ''
    OR center_id::text = {_SETTING}
"""


def _replace_policy(expression: str) -> None:
    for table in _TABLES:
        op.execute(f"DROP POLICY IF EXISTS tenant_isolation ON {table}")
        op.execute(f"CREATE POLICY tenant_isolation ON {table} USING ({expression})")


def upgrade() -> None:
    _replace_policy(_POLICY)
    # Por si alguna cambió desde la revisión: sin esto, una sola fila tumbaría el
    # arranque del contenedor, que corre las migraciones antes de levantar. Es
    # seguro: `tenant_scope` ya trataba a estas cuentas como "ve todo".
    op.execute(
        "UPDATE users SET center_id = NULL "
        "WHERE center_role = 'national_admin' AND center_id IS NOT NULL"
    )
    op.create_check_constraint(
        "ck_users_national_admin_without_center",
        "users",
        "center_role IS DISTINCT FROM 'national_admin' OR center_id IS NULL",
    )


def downgrade() -> None:
    op.drop_constraint("ck_users_national_admin_without_center", "users", type_="check")
    _replace_policy(_OLD_POLICY)
