from uuid import UUID

from app.models.center import Center
from app.models.user import User
from app.repositories.audit_repository import AuditRepository
from app.repositories.campaign_repository import CampaignRepository
from app.repositories.center_manager_repository import CenterManagerRepository
from app.repositories.center_repository import CenterRepository
from app.schemas.center import CenterCreate, CenterUpdate
from app.services.base import BaseService
from app.utils import cache
from app.utils.center_time import single_timezone_for_country
from app.utils.errors import api_error


# Lo que la página pública de una campaña enseña de cada centro participante,
# más `is_active`, que decide si aparece. Cambiar otro campo no la toca.
_PUBLIC_CAMPAIGN_FIELDS = frozenset({"name", "state_name", "country_code", "is_active"})


class CenterService(BaseService):

    def list_centers(self, active_only: bool = False, country_code: str | None = None) -> list[Center]:
        return CenterRepository(self.db).find_all(active_only=active_only, country_code=country_code)

    def get_center(self, center_id: UUID) -> Center:
        center = CenterRepository(self.db).find_by_id(center_id)
        if not center:
            raise api_error("CENTER_NOT_FOUND", "Center not found", status_code=404)
        return center

    def create_center(self, data: CenterCreate, actor: User) -> Center:
        """Da de alta un centro. Si lo crea la administración nacional, queda
        asignada a él (Fase 37): si no, nadie podría operarlo."""
        center = Center(
            name=data.name,
            address=data.address,
            contact_name=data.contact_name,
            contact_email=data.contact_email,
            contact_phone=data.contact_phone,
            country_code=data.country_code,
            state_name=data.state_name,
            legal_name=data.legal_name,
            tax_id=data.tax_id,
            timezone=data.timezone or single_timezone_for_country(data.country_code),
        )
        # Centro y asignación en una sola transacción: un centro sin nadie que
        # lo lleve solo lo podría rescatar la plataforma.
        CenterRepository(self.db).stage(center)
        if actor.center_role == "national_admin":
            CenterManagerRepository(self.db).add(center.id, actor.id, assigned_by=actor.id)
        self.db.commit()
        self.db.refresh(center)
        return center

    def update_center(self, center_id: UUID, data: CenterUpdate) -> Center:
        repo = CenterRepository(self.db)
        center = repo.find_by_id(center_id)
        if not center:
            raise api_error("CENTER_NOT_FOUND", "Center not found", status_code=404)
        changes = data.model_dump(exclude_none=True)
        public_changed = any(
            field in _PUBLIC_CAMPAIGN_FIELDS and getattr(center, field) != value
            for field, value in changes.items()
        )
        for field, value in changes.items():
            setattr(center, field, value)
        repo.commit()
        if public_changed:
            self._invalidate_campaign_pages()
        return center

    # ── Centros de demostración (solo plataforma) ────────────────────────────

    def studio_overview(self) -> list[dict]:
        return CenterRepository(self.db).studio_overview()

    def set_demo(self, center_id: UUID, is_demo: bool, *, actor_id: UUID, ip: str | None) -> dict:
        """Marca o desmarca un centro como de demostración.

        Queda en la bitácora con el antes y el después, y se borran las copias
        en caché de las cifras que cambian: sin eso, el panel público seguiría
        enseñando el número viejo hasta que venciera su TTL.
        """
        repo = CenterRepository(self.db)
        center = repo.find_by_id(center_id)
        if not center:
            raise api_error("CENTER_NOT_FOUND", "Center not found", status_code=404)

        before = bool(center.is_demo)
        center.is_demo = is_demo
        AuditRepository(self.db).log(
            "CENTER_DEMO_UPDATED",
            "center",
            user_id=actor_id,
            entity_id=str(center.id),
            extra={"before": {"is_demo": before}, "after": {"is_demo": is_demo}},
            ip=ip,
        )
        repo.commit()
        self._invalidate_cross_center_cache()

        return next(row for row in repo.studio_overview() if row["id"] == center.id)

    def _invalidate_cross_center_cache(self) -> None:
        """Las llaves de las cifras que cruzan centros.

        La vista de cada centro sobre sí mismo no cambia con la marca, así que
        sus llaves (`dashboard:national:<centro>`) se quedan.
        """
        cache.delete("public:needs")
        cache.delete("dashboard:national:all")
        self._invalidate_campaign_pages()

    def _invalidate_campaign_pages(self) -> None:
        """Las páginas públicas de campaña enseñan cifras y centros participantes.

        Se borran todas: averiguar en qué campañas participa el centro costaría
        más que las pocas llaves que hay, y no se equivoca nunca.
        """
        for slug in CampaignRepository(self.db).all_slugs():
            cache.delete(f"public:campaign:{slug}")
