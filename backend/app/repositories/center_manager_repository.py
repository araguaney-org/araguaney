from uuid import UUID

from sqlalchemy import func, select

from app.models.center import Center
from app.models.center_manager import CenterManager
from app.models.user import User
from app.repositories.base import BaseRepository


class CenterManagerRepository(BaseRepository):
    """Asignaciones de centros a la administración nacional (Fase 37).

    No extiende `TenantRepository`: la tabla no la consulta nadie con centro
    propio, solo la administración nacional y la plataforma, que ven todo.
    """

    model = CenterManager

    def find(self, center_id: UUID, user_id: UUID) -> CenterManager | None:
        return self.db.get(CenterManager, (center_id, user_id))

    def managers_of(self, center_id: UUID) -> list[User]:
        stmt = (
            select(User)
            .join(CenterManager, CenterManager.user_id == User.id)
            .where(CenterManager.center_id == center_id, *self._live())
            .order_by(User.full_name)
        )
        return list(self.db.execute(stmt).scalars())

    def find_active_national_admin(self, email: str) -> User | None:
        stmt = select(User).where(
            func.lower(User.email) == email.strip().lower(),
            User.is_active.is_(True),
            User.role == "user",
            User.center_role == "national_admin",
        )
        return self.db.execute(stmt).scalars().first()

    def count_for(self, center_id: UUID) -> int:
        """Responsables que de verdad pueden operar el centro: una cuenta
        desactivada o que dejó de ser administración nacional no cuenta."""
        stmt = (
            select(func.count())
            .select_from(CenterManager)
            .join(User, User.id == CenterManager.user_id)
            .where(CenterManager.center_id == center_id, *self._live())
        )
        return self.db.execute(stmt).scalar_one()

    def lock_center(self, center_id: UUID) -> None:
        """Serializa altas y bajas de responsables de un centro: sin esto, dos
        personas que se quitan entre sí al mismo tiempo lo dejarían vacío."""
        self.db.execute(select(Center.id).where(Center.id == center_id).with_for_update())

    def managers_by_center(self) -> dict[UUID, list[tuple[UUID, str | None]]]:
        """Quién lleva cada centro, de una sola vez (mapa de centros, Fase 38).

        Mismo criterio que `managers_of`: solo cuentas que de verdad pueden
        operar. Una asignación de alguien desactivado no se enseña, porque el
        mapa diría que el centro tiene responsable cuando no lo tiene.
        """
        stmt = (
            select(CenterManager.center_id, User.id, User.full_name, User.username)
            .join(User, User.id == CenterManager.user_id)
            .where(*self._live())
            .order_by(User.full_name, User.username)
        )
        result: dict[UUID, list[tuple[UUID, str | None]]] = {}
        for center_id, user_id, full_name, username in self.db.execute(stmt):
            result.setdefault(center_id, []).append((user_id, full_name or username))
        return result

    @staticmethod
    def _live() -> tuple:
        return (User.is_active.is_(True), User.center_role == "national_admin")

    def add(self, center_id: UUID, user_id: UUID, assigned_by: UUID | None) -> CenterManager:
        """Agrega la asignación a la sesión sin confirmar: va en la transacción
        de quien la pide (crear un centro, aprobar su solicitud)."""
        row = self.find(center_id, user_id)
        if row is None:
            row = CenterManager(center_id=center_id, user_id=user_id, assigned_by=assigned_by)
            self.db.add(row)
        return row
