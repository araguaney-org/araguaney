"""¿El rol con el que se conecta la aplicación respeta RLS?

Las políticas de Row-Level Security (migración 016) son la segunda capa del
aislamiento entre centros. Un rol superusuario o con `BYPASSRLS` se las salta
aunque la tabla tenga `FORCE ROW LEVEL SECURITY`: las políticas existen, pero no
filtran nada, y nada lo hace visible. La auditoría de diciembre de 2026 encontró
justo eso en producción.

Se revisa al arrancar y se avisa en el log. No tumba el arranque: el aislamiento
de la capa de aplicación sigue en pie, y la corrección (un rol propio para la
aplicación) es un cambio de infraestructura que se hace aparte.
"""

import logging

from sqlalchemy import text
from sqlalchemy.engine import Engine

logger = logging.getLogger(__name__)

_ROLE_QUERY = text(
    "SELECT rolsuper OR rolbypassrls FROM pg_roles WHERE rolname = current_user"
)


def role_bypasses_rls(engine: Engine) -> bool | None:
    """True si el rol actual se salta RLS; None si no aplica o no se pudo saber."""
    if engine.dialect.name != "postgresql":
        return None
    try:
        with engine.connect() as connection:
            return bool(connection.execute(_ROLE_QUERY).scalar())
    except Exception:  # noqa: BLE001 — una revisión informativa nunca tumba el arranque
        logger.exception("No se pudo revisar si el rol de la base respeta RLS")
        return None


def warn_if_role_bypasses_rls(engine: Engine) -> None:
    if role_bypasses_rls(engine):
        logger.warning(
            "El rol de la base de datos es superusuario o tiene BYPASSRLS: las "
            "políticas de Row-Level Security no se aplican. El aislamiento entre "
            "centros depende solo de la capa de aplicación."
        )
