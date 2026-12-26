from typing import Generator

from fastapi import Request
from sqlalchemy import create_engine, event, text
from sqlalchemy.orm import Session, sessionmaker, DeclarativeBase
from sqlalchemy.pool import NullPool
from app.config import settings
from app.utils.rls import ALL_CENTERS, RLS_CENTER_KEY, apply_rls_center

# Formas de URL de Postgres que pueden llegar del entorno. Railway entrega
# `postgresql://`, que SQLAlchemy 2.1 ya resuelve a psycopg 3, pero una
# configuración vieja puede traer `postgresql+psycopg2://` (driver que ya no se
# instala) o `postgres://` (que SQLAlchemy no acepta). Se normalizan aquí para no
# depender del valor por defecto ni de que alguien cambie la variable a mano.
_POSTGRES_SCHEMES = ("postgresql+psycopg2://", "postgresql+psycopg://", "postgresql://", "postgres://")


def sqlalchemy_url(url: str) -> str:
    """URL con el driver explícito: psycopg 3 para Postgres, intacta para lo demás."""
    for scheme in _POSTGRES_SCHEMES:
        if url.startswith(scheme):
            return "postgresql+psycopg://" + url[len(scheme):]
    return url


# TCP keepalives prevent Railway/PgBouncer from silently dropping idle
# connections, which otherwise surfaces as "server closed the connection
# unexpectedly" on the first query after an idle period.
_KEEPALIVE_ARGS = {
    "keepalives": 1,
    "keepalives_idle": 30,
    "keepalives_interval": 10,
    "keepalives_count": 5,
}

if settings.pgbouncer_mode:
    # PgBouncer in transaction-pooling mode manages the connection pool itself.
    # NullPool: SQLAlchemy opens/closes a connection per request (no client pool).
    # prepare_threshold=None: disables prepared statements (incompatible with
    # PgBouncer transaction mode).
    engine = create_engine(
        sqlalchemy_url(settings.database_url),
        poolclass=NullPool,
        connect_args={"prepare_threshold": None, **_KEEPALIVE_ARGS},
        hide_parameters=True,
    )
else:
    engine = create_engine(
        sqlalchemy_url(settings.database_url),
        pool_size=5,
        max_overflow=10,
        pool_pre_ping=True,
        pool_recycle=300,
        connect_args=_KEEPALIVE_ARGS,
        # Un error de SQL no lleva los valores: entre ellos va el correo de
        # quien dona, y el texto del error llega a Slack y a Sentry.
        hide_parameters=True,
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


@event.listens_for(Session, "after_begin")
def _apply_rls_center(session: Session, transaction, connection) -> None:  # noqa: ANN001
    """Fija el centro de RLS al empezar **cada** transacción de la sesión.

    `set_config(..., true)` vale solo dentro de la transacción: fijarlo una vez
    por petición no basta, porque tras el primer `commit` se pierde. Una sesión
    que nadie configuró (el worker, un script) ve todos los centros de forma
    explícita. Ver app/utils/rls.py.
    """
    apply_rls_center(session, connection)


def get_db(request: Request) -> Generator[Session, None, None]:
    """Yield a DB session with Row-Level Security context set per transaction.

    Empieza viendo todos los centros, que es lo correcto para una ruta pública.
    `get_current_user` la acota al centro de la cuenta, leído de la base y no
    del token (app/utils/rls.py).
    """
    db = SessionLocal()
    db.info[RLS_CENTER_KEY] = ALL_CENTERS
    try:
        yield db
    finally:
        db.close()
