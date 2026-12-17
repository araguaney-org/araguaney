from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.box import Box
from app.models.center import Center
from app.models.user import User
from app.repositories.base import BaseRepository


class CenterRepository(BaseRepository[Center]):

    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.model = Center

    def find_all(self, active_only: bool = False, country_code: str | None = None) -> list[Center]:
        stmt = select(Center)
        if active_only:
            stmt = stmt.where(Center.is_active.is_(True))
        if country_code is not None:
            stmt = stmt.where(Center.country_code == country_code)
        return list(self.db.execute(stmt).scalars().all())

    def find_public(self) -> list[Center]:
        """Centros que se ofrecen al público para donar: activos y no de demostración."""
        stmt = (
            select(Center)
            .where(Center.is_active.is_(True), Center.is_demo.is_(False))
            .order_by(Center.name)
        )
        return list(self.db.execute(stmt).scalars().all())

    def studio_overview(self) -> list[dict]:
        """Todos los centros con sus cifras básicas, para el panel de plataforma.

        Dos agrupaciones simples y la unión en Python: sin depender del dialecto
        y sin una consulta por centro.
        """
        centers = self.db.execute(select(Center).order_by(Center.name)).scalars().all()
        sealed = dict(
            self.db.execute(
                select(Box.center_id, func.count(Box.id))
                .where(Box.status == "SEALED")
                .group_by(Box.center_id)
            ).all()
        )
        users = dict(
            self.db.execute(
                select(User.center_id, func.count(User.id))
                .where(User.center_id.isnot(None))
                .group_by(User.center_id)
            ).all()
        )
        return [
            {
                "id": c.id,
                "name": c.name,
                "country_code": c.country_code,
                "state_name": c.state_name,
                "is_active": c.is_active,
                "is_demo": c.is_demo,
                "created_at": c.created_at,
                "sealed_boxes": int(sealed.get(c.id, 0)),
                "users": int(users.get(c.id, 0)),
            }
            for c in centers
        ]

    def find_by_id(self, center_id: UUID) -> Center | None:
        return self.db.get(Center, center_id)

    def names_by_ids(self, ids: set[UUID]) -> dict[UUID, str]:
        """Batch name lookup, one query for as many centers as the caller needs.

        Used to label a coordinator-facing response (e.g. a transfer's two
        centers) without a per-row query and without requiring `GET /v1/centers`,
        which `national_admin` gates.
        """
        if not ids:
            return {}
        rows = self.db.execute(select(Center.id, Center.name).where(Center.id.in_(ids))).all()
        return {row.id: row.name for row in rows}

    def save(self, center: Center) -> Center:
        self.db.add(center)
        self.db.commit()
        self.db.refresh(center)
        return center

    def commit(self) -> None:
        self.db.commit()
