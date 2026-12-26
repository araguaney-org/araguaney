from typing import Generator

from fastapi import Request
from sqlalchemy import create_engine, event, text
from sqlalchemy.orm import Session, sessionmaker, DeclarativeBase
from sqlalchemy.pool import NullPool
from app.config import settings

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


_RLS_CENTER_KEY = "rls_center_id"


@event.listens_for(Session, "after_begin")
def _apply_rls_center(session: Session, transaction, connection) -> None:  # noqa: ANN001
    """Fija el centro de RLS al empezar **cada** transacción de la sesión.

    `set_config(..., true)` vale solo dentro de la transacción. Fijarlo una vez
    por petición no basta: tras el primer `commit`, SQLAlchemy abre otra
    transacción y el valor vuelve a vacío, que la política lee como "ver todo".
    Un servicio que confirma y luego sigue leyendo perdía RLS a la mitad.

    `set_config(..., true)` y no `SET LOCAL ... = :cid`: psycopg 3 manda los
    parámetros aparte al servidor, y Postgres no los acepta en `SET`.
    tests/test_postgres_driver.py lo vigila contra un Postgres real.
    """
    center_id = session.info.get(_RLS_CENTER_KEY)
    if center_id is None:
        return
    connection.execute(
        text("SELECT set_config('app.current_center_id', :cid, true)"), {"cid": center_id}
    )


def get_db(request: Request) -> Generator[Session, None, None]:
    """Yield a DB session with Row-Level Security context set per transaction.

    RLSContextMiddleware stores center_id (from JWT) in request.state.rls_center_id;
    `_apply_rls_center` re-applies it at the start of every transaction.
    national_admin and anonymous public reads → '' → policy sees all rows.
    """
    db = SessionLocal()
    db.info[_RLS_CENTER_KEY] = getattr(request.state, "rls_center_id", "")
    try:
        yield db
    finally:
        db.close()
