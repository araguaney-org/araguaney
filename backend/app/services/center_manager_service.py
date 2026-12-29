"""Quién lleva cada centro: ver, agregar y quitar responsables (Fase 37).

Asignan el superadmin y cualquier administración nacional que ya lleve el
centro. Que una administración se agregue sola a un centro ajeno es justo lo que
la asignación existe para impedir, así que no hay esa puerta.

**Se agrega por correo, no eligiendo de una lista.** La administración nacional
no lista a sus pares (`user_admin_scope`): una lista de cuentas con poder es el
primer paso para atacarlas. Quien quiere sumar a alguien ya sabe su correo. De
cada responsable se devuelve solo el nombre, que es lo que hace falta para
saber a quién preguntar por un centro.
"""

from uuid import UUID

from app.models.user import User
from app.repositories.audit_repository import AuditRepository
from app.repositories.center_manager_repository import CenterManagerRepository
from app.repositories.center_repository import CenterRepository
from app.services.base import BaseService
from app.services.center_scope import can_operate, not_assigned_error
from app.utils.errors import api_error


class CenterManagerService(BaseService):

    def list_managers(self, center_id: UUID) -> list[User]:
        self._center(center_id)
        return CenterManagerRepository(self.db).managers_of(center_id)

    def assign(self, center_id: UUID, email: str, actor: User, ip: str | None) -> list[User]:
        self._ensure_operates(center_id, actor)
        repo = CenterManagerRepository(self.db)
        target = repo.find_active_national_admin(email)
        if target is None:
            # Un solo error para "no existe" y "no es administración nacional".
            # Que un acierto responda 200 sí confirma que el correo es de una
            # administración nacional activa; solo puede preguntarlo quien ya
            # lleva un centro, y queda en la bitácora.
            raise api_error(
                "MANAGER_NOT_FOUND",
                "No hay una administración nacional activa con ese correo",
                field="email",
                status_code=404,
            )
        if repo.find(center_id, target.id) is None:
            repo.add(center_id, target.id, assigned_by=actor.id)
            AuditRepository(self.db).log(
                "CENTER_MANAGER_ASSIGNED",
                "center",
                user_id=actor.id,
                entity_id=str(center_id),
                extra={"manager_id": str(target.id)},
                ip=ip,
            )
            self.db.commit()
        return repo.managers_of(center_id)

    def unassign(self, center_id: UUID, user_id: UUID, actor: User, ip: str | None) -> list[User]:
        self._ensure_operates(center_id, actor)
        repo = CenterManagerRepository(self.db)
        repo.lock_center(center_id)
        row = repo.find(center_id, user_id)
        if row is None:
            raise api_error("MANAGER_NOT_FOUND", "Esa persona no lleva este centro", status_code=404)
        # Un centro sin responsables solo lo podría operar la plataforma. Que lo
        # decida ella, no quien se va.
        if actor.role != "superadmin" and repo.count_for(center_id) <= 1:
            raise api_error(
                "LAST_MANAGER",
                "Es la única persona que lleva este centro. Agrega a alguien más antes de quitarla.",
                status_code=409,
            )
        self.db.delete(row)
        AuditRepository(self.db).log(
            "CENTER_MANAGER_REMOVED",
            "center",
            user_id=actor.id,
            entity_id=str(center_id),
            extra={"manager_id": str(user_id)},
            ip=ip,
        )
        self.db.commit()
        return repo.managers_of(center_id)

    def _center(self, center_id: UUID):  # noqa: ANN202 — Center
        center = CenterRepository(self.db).find_by_id(center_id)
        if center is None:
            raise api_error("CENTER_NOT_FOUND", "Center not found", status_code=404)
        return center

    def _ensure_operates(self, center_id: UUID, actor: User) -> None:
        self._center(center_id)
        if not can_operate(self.db, actor, center_id):
            raise not_assigned_error()
