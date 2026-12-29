"""El mapa de centros (Fase 38): quién lleva cada centro y quién trabaja en él.

Tres consultas para toda la red, no una por centro: la pantalla lo pide de una
vez y el número de centros no debe multiplicar las idas a la base. El orden lo
decide aquí el servidor (país, centro, rol, nombre) para que la vista y una
futura app nativa enseñen lo mismo.
"""

from uuid import UUID

from app.models.user import User
from app.repositories.center_manager_repository import CenterManagerRepository
from app.repositories.center_repository import CenterRepository
from app.repositories.user_repository import UserRepository
from app.schemas.center_map import CenterMapCenter, CenterMapManager, CenterMapPerson
from app.services.base import BaseService
from app.services.center_scope import writable_center_ids

# Coordinación primero: es a quien se busca cuando se mira un centro.
_ROLE_ORDER = {"coordinator": 0, "volunteer": 1}


def _name_key(name: str | None) -> str:
    return (name or "").casefold()


class CenterMapService(BaseService):

    def build(self, actor: User) -> list[CenterMapCenter]:
        centers = CenterRepository(self.db).find_all()
        managers = CenterManagerRepository(self.db).managers_by_center()
        writable = writable_center_ids(self.db, actor)

        people: dict[UUID, list[CenterMapPerson]] = {}
        for user_id, center_id, name, role, active in UserRepository(self.db).center_staff():
            people.setdefault(center_id, []).append(
                CenterMapPerson(id=user_id, name=name, center_role=role, is_active=active)
            )

        ordered = sorted(centers, key=lambda c: (c.country_code or "~", _name_key(c.name)))
        return [
            CenterMapCenter(
                id=c.id,
                name=c.name,
                state_name=c.state_name,
                country_code=c.country_code,
                is_active=bool(c.is_active),
                is_demo=bool(c.is_demo),
                can_manage=writable is None or c.id in writable,
                managers=[CenterMapManager(id=uid, name=n) for uid, n in managers.get(c.id, [])],
                people=sorted(
                    people.get(c.id, []),
                    key=lambda p: (_ROLE_ORDER.get(p.center_role, 9), _name_key(p.name)),
                ),
            )
            for c in ordered
        ]
