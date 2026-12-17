from uuid import UUID

from fastapi import BackgroundTasks

from app.arq_pool import enqueue
from app.models.campaign import Campaign
from app.repositories.campaign_repository import CampaignRepository
from app.repositories.user_campaign_repository import UserCampaignRepository
from app.schemas.campaign import CampaignCreate, CampaignUpdate
from app.services.base import BaseService
from app.services.campaign_priority_service import PUBLIC_PRIORITIES_CACHE_KEY
from app.utils import cache
from app.utils.errors import api_error
from app.utils.slug import slugify


# Campos que enseña la ficha pública (/eventos/{slug}) o el listado público.
# Si cambia cualquiera, la copia en caché deja de decir la verdad.
_PUBLIC_FIELDS = frozenset({
    "is_public",
    "is_active",
    "name",
    "description",
    "start_date",
    "end_date",
    "destination_country",
})


def _is_publicly_visible(campaign: Campaign) -> bool:
    """Las mismas condiciones con que la ficha pública abre una campaña."""
    return bool(
        campaign.is_public
        and campaign.is_active
        and not campaign.is_general
        and campaign.slug
    )


class CampaignService(BaseService):

    def list(self, active_only: bool = False) -> list[Campaign]:
        return CampaignRepository(self.db).find_all(active_only=active_only)

    def get(self, campaign_id: UUID) -> Campaign:
        campaign = CampaignRepository(self.db).find_by_id(campaign_id)
        if not campaign:
            raise api_error("CAMPAIGN_NOT_FOUND", "Campaign not found", status_code=404)
        return campaign

    def _unique_slug(self, repo: CampaignRepository, name: str) -> str:
        base = slugify(name) or "campana"
        slug = base
        suffix = 1
        while repo.slug_exists(slug):
            suffix += 1
            slug = f"{base}-{suffix}"
        return slug

    def create(
        self, data: CampaignCreate, background_tasks: BackgroundTasks | None = None
    ) -> Campaign:
        repo = CampaignRepository(self.db)
        campaign = Campaign(
            name=data.name,
            slug=self._unique_slug(repo, data.name),
            origin_country=data.origin_country,
            destination_country=data.destination_country,
            description=data.description,
            start_date=data.start_date,
            end_date=data.end_date,
            # Explícitos y no del server_default: el servicio decide qué es una
            # campaña nueva sin depender de cómo cada motor lee "false".
            is_active=True,
            is_general=False,
            is_public=data.is_public,
        )
        campaign = repo.save(campaign)
        if data.center_ids:
            UserCampaignRepository(self.db).assign_users_from_centers(data.center_ids, campaign.id)
        repo.commit()
        if _is_publicly_visible(campaign):
            self._invalidate_public_cache(campaign.slug)
            self._ping_indexnow(campaign, background_tasks)
        return campaign

    def update(
        self,
        campaign_id: UUID,
        data: CampaignUpdate,
        background_tasks: BackgroundTasks | None = None,
    ) -> Campaign:
        repo = CampaignRepository(self.db)
        campaign = repo.find_by_id(campaign_id)
        if not campaign:
            raise api_error("CAMPAIGN_NOT_FOUND", "Campaign not found", status_code=404)
        if campaign.is_general and data.is_active is False:
            raise api_error("PROTECTED_CAMPAIGN", "La campaña general no se puede desactivar", status_code=422)
        if campaign.is_general and data.is_public is True:
            # La general recibe todo lo que no tiene campaña: no es un evento y
            # no tiene página propia que enseñar.
            raise api_error(
                "PROTECTED_CAMPAIGN",
                "La campaña general no se puede publicar",
                field="is_public",
                status_code=422,
            )
        was_visible = _is_publicly_visible(campaign)
        changes = data.model_dump(exclude_none=True)
        for field, value in changes.items():
            setattr(campaign, field, value)
        repo.commit()
        if _PUBLIC_FIELDS.intersection(changes):
            self._invalidate_public_cache(campaign.slug)
        if not was_visible and _is_publicly_visible(campaign):
            self._ping_indexnow(campaign, background_tasks)
        return campaign

    @staticmethod
    def _ping_indexnow(campaign: Campaign, background_tasks: BackgroundTasks | None) -> None:
        """Avisa a IndexNow (Bing, y por él ChatGPT/Copilot) que hay una página nueva.

        Solo se llama cuando la página de verdad pasa a ser pública: avisar de
        una dirección que responde 404 gasta la confianza del buscador.
        """
        if background_tasks is not None:
            enqueue(background_tasks, "submit_indexnow_task", f"/eventos/{campaign.slug}")

    @staticmethod
    def _invalidate_public_cache(slug: str | None) -> None:
        """Vacía el listado público, el agregado de prioridades y la ficha.

        El agregado depende de qué campañas son visibles y de su nombre y país,
        así que cae con los mismos cambios que el listado.
        """
        cache.delete("public:campaigns")
        cache.delete(PUBLIC_PRIORITIES_CACHE_KEY)
        if slug:
            cache.delete(f"public:campaign:{slug}")
