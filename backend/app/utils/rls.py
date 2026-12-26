"""El centro que ven las políticas de Row-Level Security en cada transacción.

Las políticas (migraciones 016 y 060) leen `app.current_center_id`:

- `ALL_CENTERS` (`*`): ve todos los centros. Rutas públicas, administración
  nacional, superadmin, el worker y los scripts.
- un UUID: solo ese centro. Voluntariado y coordinación.
- `NO_CENTER` (vacío) o sin valor: no ve nada. Falla cerrado: una cuenta de
  centro sin centro, o una conexión que nadie configuró, no ve todo.

Hasta la Fase 36 el vacío significaba "ver todo" y el centro salía del claim del
JWT, que puede quedar viejo hasta que el token caduca. Ahora sale de la base, en
`get_current_user`, y lo que no pasa por ahí (rutas públicas, el worker) dice
explícitamente que ve todo.

El valor se aplica al empezar cada transacción (`app.database`), porque
`set_config(..., true)` muere con la transacción.
"""

from contextlib import contextmanager
from typing import Iterator

from sqlalchemy import text
from sqlalchemy.orm import Session

RLS_CENTER_KEY = "rls_center_id"
ALL_CENTERS = "*"
NO_CENTER = ""

_SET_CENTER = text("SELECT set_config('app.current_center_id', :cid, true)")


def rls_center_for(user) -> str:  # noqa: ANN001 — un User; evita el import circular
    """Lo que ve en la base una persona según su cuenta, no según su token."""
    if user.role == "superadmin" or user.center_role == "national_admin":
        return ALL_CENTERS
    if user.center_id is None:
        return NO_CENTER
    return str(user.center_id)


def apply_rls_center(session: Session, connection) -> None:  # noqa: ANN001
    """Fija en la conexión el centro guardado en la sesión. Solo en Postgres:
    las pruebas sobre SQLite no tienen `set_config` ni políticas."""
    if connection.dialect.name != "postgresql":
        return
    center = session.info.get(RLS_CENTER_KEY, ALL_CENTERS)
    connection.execute(_SET_CENTER, {"cid": center})


def set_rls_center(session: Session, center: str) -> None:
    """Cambia el centro de la sesión, también en la transacción ya abierta."""
    session.info[RLS_CENTER_KEY] = center
    if session.in_transaction():
        apply_rls_center(session, session.connection())


@contextmanager
def all_centers(session: Session) -> Iterator[None]:
    """Ver todos los centros dentro del bloque y volver al centro de antes.

    Para operaciones que cruzan centros por diseño (recibir una transferencia:
    el destino mueve cajas del origen). Se usa **después** de que la capa de
    aplicación validó quién puede hacerlo: esto no autoriza nada, solo evita que
    RLS esconda lo que la aplicación ya decidió que se puede tocar.
    """
    previous = session.info.get(RLS_CENTER_KEY, ALL_CENTERS)
    set_rls_center(session, ALL_CENTERS)
    try:
        yield
    finally:
        session.info[RLS_CENTER_KEY] = previous
        # Si el bloque falló, la sesión puede estar esperando un rollback y tocar
        # la conexión taparía el error original. La siguiente transacción toma
        # el valor restaurado de `session.info` de todos modos.
        try:
            if session.in_transaction():
                apply_rls_center(session, session.connection())
        except Exception:  # noqa: BLE001
            pass
