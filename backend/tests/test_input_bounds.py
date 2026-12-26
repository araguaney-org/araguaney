"""Textos y listas con tope en las escrituras con sesión (Fase 35).

Sin tope, cualquier cuenta de centro podía inflar la base y la memoria, y la
descripción entera de una solicitud viaja al modelo de IA en cada emparejamiento.
Los topes son holgados: en producción, la nota más larga mide decenas de
caracteres y la captura más grande tiene unas decenas de cajas.
"""

import uuid

import pytest
from pydantic import ValidationError

from app.schemas.intake import IntakeCreate
from app.schemas.product_type import ProductAliasCreate
from app.schemas.studio import RequestCreate, RequestMessageCreate


def _box() -> dict:
    return {"product_type_id": str(uuid.uuid4()), "quantity": 1, "unit": "unidades"}


@pytest.mark.parametrize(
    "build",
    [
        lambda: IntakeCreate(boxes=[_box()], notes="x" * 15001),
        lambda: IntakeCreate(boxes=[_box()], donante_libre="x" * 501),
        lambda: IntakeCreate(boxes=[_box()] * 1001),
        lambda: IntakeCreate(boxes=[{**_box(), "batch": "x" * 101}]),
        lambda: RequestCreate(title="t", description="x" * 5001),
        lambda: RequestMessageCreate(body="x" * 5001),
        lambda: ProductAliasCreate(alias="x" * 201),
    ],
)
def test_oversized_inputs_are_rejected(build):
    with pytest.raises(ValidationError):
        build()


def test_ordinary_inputs_still_validate():
    intake = IntakeCreate(boxes=[_box()] * 36, notes="Donación de la parroquia")
    assert len(intake.boxes) == 36
    assert RequestCreate(title="Insulina", description="Se necesita en Valencia").title == "Insulina"
