"""El nombre y la descripción de una campaña tienen tope.

Son los textos que la página pública enseña y que viajan dentro del JSON-LD.
El escape contra la inyección vive en el frontend (src/lib/json-ld.ts); el tope
aquí frena basura y abuso en el origen.
"""

import pytest
from pydantic import ValidationError

from app.schemas.campaign import (
    CAMPAIGN_DESCRIPTION_MAX,
    CAMPAIGN_NAME_MAX,
    CampaignCreate,
    CampaignUpdate,
)


def test_campaign_name_over_the_limit_is_rejected():
    with pytest.raises(ValidationError):
        CampaignCreate(name="x" * (CAMPAIGN_NAME_MAX + 1))
    with pytest.raises(ValidationError):
        CampaignUpdate(name="x" * (CAMPAIGN_NAME_MAX + 1))


def test_campaign_description_over_the_limit_is_rejected():
    with pytest.raises(ValidationError):
        CampaignCreate(name="Sismo", description="x" * (CAMPAIGN_DESCRIPTION_MAX + 1))
    with pytest.raises(ValidationError):
        CampaignUpdate(description="x" * (CAMPAIGN_DESCRIPTION_MAX + 1))


def test_an_empty_campaign_name_is_rejected():
    with pytest.raises(ValidationError):
        CampaignCreate(name="")


def test_a_normal_campaign_still_validates():
    campaign = CampaignCreate(name="Sismo en el norte de Venezuela", description="Ayuda para Carabobo.")
    assert campaign.name.startswith("Sismo")
    assert CampaignUpdate(description=None).description is None
