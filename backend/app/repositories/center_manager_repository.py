from uuid import UUID

from sqlalchemy import func, select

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
            .where(CenterManager.center_id == center_id)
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
        stmt = select(func.count()).select_from(CenterManager).where(CenterManager.center_id == center_id)
        return self.db.execute(stmt).scalar_one()

    def add(self, center_id: UUID, user_id: UUID, assigned_by: UUID | None) -> CenterManager:
        """Agrega la asignación a la sesión sin confirmar: va en la transacción
        de quien la pide (crear un centro, aprobar su solicitud)."""
        row = self.find(center_id, user_id)
        if row is None:
            row = CenterManager(center_id=center_id, user_id=user_id, assigned_by=assigned_by)
            self.db.add(row)
        return row
