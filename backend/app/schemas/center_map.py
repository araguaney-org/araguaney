"""El mapa de centros (Fase 38): toda la red, por partes.

Solo lectura y solo lo necesario para entender la estructura: nombre, rol y si
la cuenta está activa. Nada de correos ni teléfonos: es una vista de conjunto,
y el detalle de cada persona sigue en Equipo, donde ya aplica su propia regla.

El mapa trae de cada centro las cifras y un adelanto de su gente, no a toda:
la respuesta pesa lo mismo con cincuenta personas por centro que con cinco mil.
El resto se pide por centro y por páginas (`CenterPeoplePage`).
"""

from typing import Literal
from uuid import UUID

from app.schemas._base import StrictModel

StaffRole = Literal["coordinator", "volunteer"]


class CenterMapManager(StrictModel):
    id: UUID
    name: str | None


class CenterMapPerson(StrictModel):
    id: UUID
    name: str | None
    center_role: str
    is_active: bool


class CenterMapGroup(StrictModel):
    """Coordinación o voluntariado de un centro."""

    role: StaffRole
    total: int
    active: int
    # Con búsqueda: cuántas personas del grupo coinciden. Sin búsqueda, `None`.
    matched: int | None = None
    # Las primeras del grupo, o las primeras que coinciden con la búsqueda.
    preview: list[CenterMapPerson]


class CenterMapCenter(StrictModel):
    id: UUID
    name: str
    state_name: str | None
    country_code: str | None
    is_active: bool
    is_demo: bool
    # Si quien consulta opera este centro (Fase 37).
    can_manage: bool
    managers: list[CenterMapManager]
    groups: list[CenterMapGroup]
    # El adelanto de los dos grupos juntos, coordinación primero.
    people: list[CenterMapPerson]


class CenterPeoplePage(StrictModel):
    items: list[CenterMapPerson]
    total: int
