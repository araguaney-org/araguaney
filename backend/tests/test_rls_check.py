"""La revisión de RLS al arrancar no aplica fuera de Postgres y nunca falla.

Contra un Postgres real la cubre tests/test_postgres_driver.py.
"""

from sqlalchemy import create_engine

from app.utils.rls_check import role_bypasses_rls, warn_if_role_bypasses_rls


def test_rls_role_check_does_not_apply_outside_postgres():
    engine = create_engine("sqlite://")
    try:
        assert role_bypasses_rls(engine) is None
        warn_if_role_bypasses_rls(engine)  # no lanza
    finally:
        engine.dispose()
