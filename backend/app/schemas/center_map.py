"""El mapa de centros (Fase 38): toda la red en una sola respuesta.

Solo lectura y solo lo necesario para entender la estructura: nombre, rol y si
la cuenta está activa. Nada de correos ni teléfonos: es una vista de conjunto,
y el detalle de cada persona sigue en Equipo, donde ya aplica su propia regla.
"""

from uuid import UUID

from app.schemas._base import StrictModel


class CenterMapManager(StrictModel):
    id: UUID
    name: str | None


class CenterMapPerson(StrictModel):
    id: UUID
    name: str | None
    center_role: str
    is_active: bool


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
    people: list[CenterMapPerson]
