"""Quién administra la gente de un centro.

Una sola regla para todo lo que la coordinación hace sobre su propio equipo
(enlaces de invitación, solicitudes, activar o desactivar cuentas), para que
no haya dos versiones que se desincronicen:

- Coordinación: solo su propio centro.
- Administración nacional: los centros de su país, o todos si no tiene país
  asignado (la misma semántica que `reviewer_country_scope`).
- Superadmin: cualquier centro.
"""

from uuid import UUID

from sqlalchemy.orm import Session

from app.models.center import Center
from app.models.user import User
from app.repositories.center_repository import CenterRepository
from app.utils.errors import api_error


def managed_center(db: Session, center_id: UUID, actor: User) -> Center:
    """El centro, si `actor` puede administrar a su gente; si no, levanta."""
    center = CenterRepository(db).find_by_id(center_id)
    if center is None:
        raise api_error("CENTER_NOT_FOUND", "Center not found", status_code=404)

    if actor.role == "superadmin":
        return center
    if actor.center_role == "national_admin":
        if actor.country_code is None or actor.country_code == center.country_code:
            return center
    elif actor.center_role == "coordinator" and actor.center_id == center.id:
        return center
    raise api_error("FORBIDDEN", "You cannot manage this center's people", status_code=403)
