from uuid import UUID

from sqlalchemy import exists, func, or_, select
from sqlalchemy.orm import Session

from app.models.box import Box
from app.models.center import Center
from app.models.intake import Intake
from app.models.user import User
from app.models.user_campaign import UserCampaign
from app.repositories.base import BaseRepository
from app.repositories.box_metrics import in_transit
from app.repositories.demo_centers import real_centers_only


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

    def accepts_public_donations(self, center_id: UUID) -> bool:
        """Si el formulario público puede apuntar una donación a este centro.

        Es la misma regla que `find_public`: activo y no de demostración. El
        formulario ya solo ofrece esos, pero la petición se puede armar a mano.
        """
        stmt = select(Center.id).where(
            Center.id == center_id, Center.is_active.is_(True), Center.is_demo.is_(False)
        )
        return self.db.execute(stmt).first() is not None

    def find_public_for_campaign(self, campaign_id: UUID) -> list[Center]:
        """Centros que participan en una campaña, para su página pública.

        Participa quien tiene al menos una recepción en la campaña o alguien de
        su equipo como miembro (`user_campaigns`; así entran los centros que se
        eligieron al crearla). Solo activos y no de demostración. Los `EXISTS`
        evitan duplicados sin `DISTINCT`, y el orden se resuelve en Python
        porque SQLite y Postgres no ponen los nulos en el mismo lugar.
        """
        has_intake = exists().where(
            Intake.center_id == Center.id, Intake.campaign_id == campaign_id
        )
        has_member = exists().where(
            User.center_id == Center.id,
            UserCampaign.user_id == User.id,
            UserCampaign.campaign_id == campaign_id,
        )
        stmt = select(Center).where(
            Center.is_active.is_(True), real_centers_only(), or_(has_intake, has_member)
        )
        centers = self.db.execute(stmt).scalars().all()
        return sorted(centers, key=_public_location_key)

    def studio_overview(self) -> list[dict]:
        """Todos los centros con sus cifras básicas, para el panel de plataforma.

        Dos agrupaciones simples y la unión en Python: sin depender del dialecto
        y sin una consulta por centro.
        """
        centers = self.db.execute(select(Center).order_by(Center.name)).scalars().all()
        sealed = dict(
            self.db.execute(
                select(Box.center_id, func.count(Box.id))
                # Lo que va en camino no está en el anaquel de nadie (box_metrics.py).
                # Sin `box_metric_conditions`: esta vista incluye los centros de
                # demostración a propósito.
                .where(Box.status == "SEALED", ~in_transit())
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

    def stage(self, center: Center) -> Center:
        """Agrega el centro y le da id sin confirmar: lo que se crea con él
        (su asignación, su coordinación) va en la misma transacción."""
        self.db.add(center)
        self.db.flush()
        return center

    def save(self, center: Center) -> Center:
        self.db.add(center)
        self.db.commit()
        self.db.refresh(center)
        return center

    def commit(self) -> None:
        self.db.commit()


def _public_location_key(center: Center) -> tuple:
    """País, luego estado, luego nombre; lo que no tiene país o estado va al final."""
    return (
        center.country_code is None, center.country_code or "",
        center.state_name is None, (center.state_name or "").casefold(),
        center.name.casefold(),
    )
