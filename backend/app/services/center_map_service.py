"""El mapa de centros (Fase 38): quién lleva cada centro y quién trabaja en él.

La respuesta no crece con la gente. De cada centro van las cifras de
coordinación y voluntariado y un adelanto de las primeras personas; el resto se
pide por centro y por páginas (`people_page`). Son unas pocas consultas para
toda la red, sin importar cuántos centros o personas haya.

Con búsqueda, el filtro corre en la base: el navegador ya no tiene todos los
nombres, así que no podría buscarlos. Un centro aparece si coincide su nombre,
su estado o alguno de sus responsables (y entonces se enseña su adelanto
normal, aunque también coincida alguien de su gente), o si solo coincide
alguien de su gente (y entonces el adelanto son esas personas).
"""

from uuid import UUID

from app.models.center import Center
from app.models.user import User
from app.repositories.center_manager_repository import CenterManagerRepository
from app.repositories.center_repository import CenterRepository
from app.repositories.user_repository import UserRepository
from app.schemas.center_map import (
    CenterMapCenter,
    CenterMapGroup,
    CenterMapManager,
    CenterMapPerson,
    CenterPeoplePage,
    StaffRole,
)
from app.services.base import BaseService
from app.services.center_scope import writable_center_ids
from app.utils.errors import api_error
from app.utils.sql_fold import contains_pattern
from app.utils.text_matching import normalize

# Lo que cabe en una caja antes del «+N más». El panel usa el mismo número.
PREVIEW_PER_GROUP = 6
ROLES: tuple[StaffRole, ...] = ("coordinator", "volunteer")


def _name_key(name: str | None) -> str:
    return normalize(name or "")


def _hits(term: str, *texts: str | None) -> bool:
    return any(term in normalize(t) for t in texts if t)


class CenterMapService(BaseService):

    def build(self, actor: User, query: str | None = None) -> list[CenterMapCenter]:
        centers = CenterRepository(self.db).find_all()
        managers = CenterManagerRepository(self.db).managers_by_center()
        users = UserRepository(self.db)
        writable = writable_center_ids(self.db, actor)
        counts = users.staff_counts()

        pattern = contains_pattern(query) if query else None
        matched: dict[tuple[UUID, str], int] = {}
        # Centros que aparecen solo por alguien de su gente: su adelanto son
        # las personas que coinciden. Si coincide el centro mismo (nombre,
        # estado o responsable), se enseña completo aunque también coincida
        # alguien, porque eso es lo que se buscó.
        by_people: set[UUID] = set()
        if pattern is not None:
            term = normalize(query or "").strip()
            matched = users.staff_match_counts(pattern)
            by_people = {cid for (cid, _), n in matched.items() if n}
            by_center = {
                c.id
                for c in centers
                if _hits(term, c.name, c.state_name, *(n for _, n in managers.get(c.id, [])))
            }
            centers = [c for c in centers if c.id in by_center or c.id in by_people]
            by_people -= by_center

        ids = {c.id for c in centers}
        preview = self._preview(users, ids - by_people, None)
        if pattern is not None:
            preview.update(self._preview(users, by_people, pattern))

        ordered = sorted(centers, key=lambda c: ((c.country_code or "~").upper(), _name_key(c.name)))
        return [
            self._center(c, managers, counts, matched, preview, writable, searched=c.id in by_people)
            for c in ordered
        ]

    def people_page(
        self, center_id: UUID, role: StaffRole, query: str | None, offset: int, limit: int
    ) -> CenterPeoplePage:
        if CenterRepository(self.db).find_by_id(center_id) is None:
            raise api_error("CENTER_NOT_FOUND", "Center not found", status_code=404)
        pattern = contains_pattern(query) if query else None
        rows, total = UserRepository(self.db).staff_page(center_id, role, pattern, offset, limit)
        return CenterPeoplePage(
            items=[CenterMapPerson(id=uid, name=n, center_role=r, is_active=a) for uid, n, r, a in rows],
            total=total,
        )

    @staticmethod
    def _preview(
        users: UserRepository, center_ids: set[UUID], pattern: str | None
    ) -> dict[tuple[UUID, str], list[CenterMapPerson]]:
        result: dict[tuple[UUID, str], list[CenterMapPerson]] = {}
        for uid, cid, name, role, active in users.staff_preview(PREVIEW_PER_GROUP, center_ids, pattern):
            result.setdefault((cid, role), []).append(
                CenterMapPerson(id=uid, name=name, center_role=role, is_active=active)
            )
        return result

    @staticmethod
    def _center(
        c: Center,
        managers: dict[UUID, list[tuple[UUID, str | None]]],
        counts: dict[tuple[UUID, str], tuple[int, int]],
        matched: dict[tuple[UUID, str], int],
        preview: dict[tuple[UUID, str], list[CenterMapPerson]],
        writable: frozenset[UUID] | None,
        *,
        searched: bool,
    ) -> CenterMapCenter:
        groups = [
            CenterMapGroup(
                role=role,
                total=counts.get((c.id, role), (0, 0))[0],
                active=counts.get((c.id, role), (0, 0))[1],
                matched=matched.get((c.id, role), 0) if searched else None,
                preview=preview.get((c.id, role), []),
            )
            for role in ROLES
        ]
        return CenterMapCenter(
            id=c.id,
            name=c.name,
            state_name=c.state_name,
            country_code=c.country_code,
            is_active=bool(c.is_active),
            is_demo=bool(c.is_demo),
            can_manage=writable is None or c.id in writable,
            managers=[CenterMapManager(id=uid, name=n) for uid, n in managers.get(c.id, [])],
            groups=groups,
            people=[p for g in groups for p in g.preview],
        )
