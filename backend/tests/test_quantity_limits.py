"""Cantidades y pesos de una caja: positivos y con tope.

Una caja con cantidad negativa se sellaba y restaba de los totales nacionales y
de los manifiestos; una cantidad enorme reventaba en Postgres con un 500. La
regla vive en dos lugares a propósito: en el esquema, para responder un 422
claro, y como CHECK en la base, para que ningún camino futuro la salte.
"""

import uuid
from decimal import Decimal

import pytest
from pydantic import ValidationError

from app.models.box import Box
from app.schemas._base import MAX_QUANTITY, MAX_WEIGHT_KG
from app.schemas.intake import BoxDraft
from app.schemas.pallet import PalletCloseIn, PalletCreate
from app.schemas.reception import ReceptionPalletWeightIn


def _draft(**overrides):
    data = {"product_type_id": str(uuid.uuid4()), "quantity": 10, "unit": "unidades"}
    data.update(overrides)
    return BoxDraft(**data)


@pytest.mark.parametrize("quantity", [0, -1, -5000, MAX_QUANTITY + 1])
def test_box_quantity_out_of_range_is_rejected(quantity):
    with pytest.raises(ValidationError):
        _draft(quantity=quantity)


@pytest.mark.parametrize("weight", ["0", "-1.5", str(MAX_WEIGHT_KG + 1)])
def test_box_weight_out_of_range_is_rejected(weight):
    with pytest.raises(ValidationError):
        _draft(weight_kg=weight)


def test_a_normal_box_validates():
    draft = _draft(quantity=240, weight_kg="12.5")
    assert draft.quantity == 240
    assert draft.weight_kg == Decimal("12.5")
    assert _draft(weight_kg=None).weight_kg is None


@pytest.mark.parametrize(
    "build",
    [
        lambda: PalletCreate(tare_weight_kg="-1"),
        lambda: PalletCloseIn(gross_weight_kg="-0.5"),
        lambda: PalletCloseIn(height_cm=-10),
        lambda: ReceptionPalletWeightIn(pallet_id=str(uuid.uuid4()), gross_weight_kg="-3"),
    ],
)
def test_pallet_weights_cannot_be_negative(build):
    with pytest.raises(ValidationError):
        build()


def test_the_database_also_refuses_non_positive_boxes():
    checks = {c.name: str(c.sqltext) for c in Box.__table__.constraints if c.name and c.name.startswith("ck_boxes_")}
    assert "ck_boxes_quantity_positive" in checks
    assert "ck_boxes_weight_positive" in checks


def test_a_pallet_without_tare_can_still_say_zero():
    """0 se aceptaba antes en tarimas y recepción, y un cliente lo puede mandar
    como "sin tara": rechazarlo volvería definitiva una captura sin conexión."""
    assert PalletCreate(tare_weight_kg="0").tare_weight_kg == Decimal("0")
    assert PalletCloseIn(gross_weight_kg="0", height_cm=0).height_cm == 0
