"""Activar y desactivar a la gente de un centro desde su propia coordinación.

Hasta la Fase 31 solo se podía desde Studio. Con la entrada por enlace, la
coordinación recibe gente que no conoce de antemano, y necesita poder sacar a
alguien sin esperar a la administración de la plataforma.

Las reglas, de la más a la menos obvia:

- **Nadie se desactiva a sí mismo.** Se quedaría fuera sin forma de volver.
- **Solo hacia abajo.** La coordinación actúa sobre voluntariado; la
  administración nacional, sobre voluntariado y coordinación de los centros de
  su país. Entre pares no: dos coordinaciones de un mismo centro no pueden
  sacarse una a la otra.
- **Las cuentas de plataforma no existen para esta ruta.** Mismo 404 que una
  cuenta de otro centro: distinguirlos confirmaría que existe.
- **Desactivar corta las sesiones abiertas.** El token de acceso ya se rechaza
  por `is_active` en cada petición; además se revocan los de refresco para que
  ningún dispositivo quede con una sesión que parece viva.
"""

from uuid import UUID

from app.models.user import User
from app.repositories.audit_repository import AuditRepository
from app.repositories.refresh_token_repository import RefreshTokenRepository
from app.repositories.user_repository import UserRepository
from app.services.base import BaseService
from app.services.center_scope import ensure_can_undo, managed_center
from app.utils.errors import api_error

# Qué roles de centro puede activar o desactivar cada quien.
_MANAGEABLE = {
    "coordinator": frozenset({"volunteer"}),
    "national_admin": frozenset({"volunteer", "coordinator"}),
}
_PLATFORM_MANAGEABLE = frozenset({"volunteer", "coordinator"})


class CenterMemberService(BaseService):

    def set_active(
        self, center_id: UUID, user_id: UUID, actor: User, active: bool, ip: str | None = None
    ) -> User:
        center = managed_center(self.db, center_id, actor)
        target = UserRepository(self.db).find_by_id(user_id)
        if target is None or target.center_id != center.id or target.role != "user":
            raise api_error("USER_NOT_FOUND", "User not found", status_code=404)
        if target.id == actor.id:
            raise api_error(
                "CANNOT_CHANGE_SELF", "You cannot change your own account status", status_code=409
            )

        allowed = (
            _PLATFORM_MANAGEABLE if actor.role == "superadmin"
            else _MANAGEABLE.get(actor.center_role or "", frozenset())
        )
        if target.center_role not in allowed:
            raise api_error(
                "FORBIDDEN", "You cannot change the status of this account", status_code=403
            )

        if target.is_active == active:
            return target

        if active:
            deactivator = (
                UserRepository(self.db).find_by_id(target.deactivated_by)
                if target.deactivated_by else None
            )
            ensure_can_undo(actor, deactivator)

        target.is_active = active
        target.deactivated_by = None if active else actor.id
        revoked = 0
        if not active:
            revoked = RefreshTokenRepository(self.db).revoke_all_for_user(target.id)
        AuditRepository(self.db).log(
            "USER_ACTIVATED" if active else "USER_DEACTIVATED",
            "user",
            user_id=actor.id,
            entity_id=str(target.id),
            extra={
                "center_id": str(center.id),
                "center_role": target.center_role,
                "sessions_revoked": revoked,
            },
            ip=ip,
        )
        self.db.commit()
        self.db.refresh(target)
        return target
