"""Quién administra la gente de un centro.

Una sola regla para todo lo que la coordinación hace sobre su propio equipo
(enlaces de invitación, solicitudes, activar o desactivar cuentas), para que
no haya dos versiones que se desincronicen:

- Coordinación: solo su propio centro.
- Administración nacional: los centros que tiene asignados (Fase 37). Ve
  todos, pero solo opera los suyos; ver `app/models/center_manager.py`.
- Superadmin: cualquier centro.

`writable_center_ids` es la misma regla para cualquier escritura, no solo la
gente: la usa `app/utils/write_scope.py` para revisar cada `flush`.
"""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.center import Center
from app.models.center_manager import CenterManager
from app.models.user import User
from app.repositories.center_repository import CenterRepository
from app.utils.errors import api_error


def assigned_center_ids(db: Session, user_id: UUID) -> frozenset[UUID]:
    """Los centros que una administración nacional tiene asignados."""
    rows = db.execute(select(CenterManager.center_id).where(CenterManager.user_id == user_id))
    return frozenset(rows.scalars())


def writable_center_ids(db: Session, actor: User) -> frozenset[UUID] | None:
    """Los centros donde `actor` puede escribir; `None` es cualquiera.

    Solo acota a la administración nacional. Voluntariado y coordinación ya
    escriben solo en su centro por otra vía (`tenant_scope`, RLS), y repetir
    aquí su regla abriría una segunda versión que se puede desincronizar.
    """
    if actor.role == "superadmin" or actor.center_role != "national_admin":
        return None
    return assigned_center_ids(db, actor.id)


def can_operate(db: Session, actor: User, center_id: UUID) -> bool:
    writable = writable_center_ids(db, actor)
    return writable is None or center_id in writable


def managed_center(db: Session, center_id: UUID, actor: User) -> Center:
    """El centro, si `actor` puede administrar a su gente; si no, levanta."""
    center = CenterRepository(db).find_by_id(center_id)
    if center is None:
        raise api_error("CENTER_NOT_FOUND", "Center not found", status_code=404)

    if actor.role == "superadmin":
        return center
    if actor.center_role == "national_admin":
        if center.id in assigned_center_ids(db, actor.id):
            return center
        raise not_assigned_error()
    elif actor.center_role == "coordinator" and actor.center_id == center.id:
        return center
    raise api_error("FORBIDDEN", "You cannot manage this center's people", status_code=403)


def not_assigned_error():  # noqa: ANN201 — HTTPException
    """El error de operar un centro que no se tiene asignado.

    403 y no 404: la administración nacional ve el centro, así que fingir que
    no existe no esconde nada y sí confunde.
    """
    return api_error(
        "CENTER_NOT_ASSIGNED",
        "No tienes asignado este centro. Puedes verlo, pero solo lo opera quien lo tiene asignado.",
        status_code=403,
    )


# Jerarquía para decidir quién puede deshacer lo que hizo otro. Solo importa el
# orden: una decisión se deshace desde el mismo rango o uno superior.
_RANK_BY_CENTER_ROLE = {"volunteer": 0, "coordinator": 1, "national_admin": 2}
_RANK_SUPERADMIN = 3
# Lo desactivado antes de registrar quién lo hizo vino de Studio, que solo
# opera la administración nacional o superadmin.
_RANK_UNKNOWN_DEACTIVATOR = 2


def rank(user: User | None) -> int:
    if user is None:
        return _RANK_UNKNOWN_DEACTIVATOR
    if user.role == "superadmin":
        return _RANK_SUPERADMIN
    return _RANK_BY_CENTER_ROLE.get(user.center_role or "", 0)


def ensure_can_undo(actor: User, decided_by: User | None) -> None:
    """Levanta si quien decidió algo tiene más rango que quien quiere deshacerlo."""
    if rank(decided_by) > rank(actor):
        raise api_error(
            "DECIDED_BY_HIGHER_ROLE",
            "A higher role made this decision; only that level can undo it",
            status_code=403,
        )
