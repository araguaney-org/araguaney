from uuid import UUID

from sqlalchemy import case, func, select
from sqlalchemy.sql.elements import ColumnElement
from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.base import BaseRepository
from app.utils.sql_fold import folded, matches

_STAFF_ROLES = ("coordinator", "volunteer")


def _staff_filter() -> tuple:
    """Gente de un centro: coordinación y voluntariado, activas o no."""
    return (User.center_id.is_not(None), User.role == "user", User.center_role.in_(_STAFF_ROLES))


def _display_name() -> ColumnElement:
    """El nombre completo o, sin él, el usuario. Nunca el correo."""
    return func.coalesce(User.full_name, User.username)


def _name_order() -> tuple:
    # Plegado, para que «Álvaro» no quede después de «Zoe»; el id desempata.
    return (folded(_display_name()), User.id)


class UserRepository(BaseRepository[User]):

    def find_by_id(self, user_id: UUID) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()

    def find_by_email(self, email: str) -> User | None:
        return self.db.query(User).filter(User.email == email).first()

    def find_by_username(self, username: str) -> User | None:
        return self.db.query(User).filter(User.username == username).first()

    def find_by_verification_token(self, token: str) -> User | None:
        return self.db.query(User).filter(User.verification_token == token).first()

    def find_by_reset_token(self, token: str) -> User | None:
        return self.db.query(User).filter(User.reset_password_token == token).first()

    def find_active_by_identifier(self, identifier: str) -> User | None:
        """Find active user by email OR username."""
        return self.db.query(User).filter(
            (User.email == identifier) | (User.username == identifier)
        ).first()

    def find_review_recipients(self, country_code: str) -> list[str]:
        """Emails of who should be notified about a new center application in
        `country_code`: active national_admins of that country. If that country
        has no national_admin yet, fall back to active superadmins so nothing
        goes unreviewed."""
        admins = (
            self.db.query(User.email)
            .filter(
                User.is_active.is_(True),
                User.center_role == "national_admin",
                User.country_code == country_code,
            )
            .all()
        )
        if admins:
            return [e for (e,) in admins]
        supers = (
            self.db.query(User.email)
            .filter(User.is_active.is_(True), User.role == "superadmin")
            .all()
        )
        return [e for (e,) in supers]

    def coordinator_ids(self, center_id: UUID) -> list[UUID]:
        """Quién coordina ese centro, para avisarle de algo que le toca resolver.

        Solo coordinación, no voluntariado: las dos cosas que hoy generan aviso
        —una revisión de riesgo y un envío entregado— son suyas por el modelo de
        roles. Avisarle a quien captura de una revisión sería además invitarlo a
        intervenir en algo que la regla del dominio le prohíbe resolver.

        La administración nacional no entra aquí: no tiene centro, y sus avisos
        (si algún día los hay) se resuelven por otra vía.
        """
        rows = (
            self.db.query(User.id)
            .filter(
                User.is_active.is_(True),
                User.center_id == center_id,
                User.center_role == "coordinator",
            )
            .all()
        )
        return [row_id for (row_id,) in rows]

    def email_exists(self, email: str) -> bool:
        # Sin distinguir mayúsculas: "Ana@x.org" y "ana@x.org" son el mismo
        # buzón, y una cuenta por cada forma de escribirlo sería un duplicado.
        return (
            self.db.query(User.id)
            .filter(func.lower(User.email) == email.strip().lower())
            .first()
            is not None
        )

    def username_exists(self, username: str) -> bool:
        return self.db.query(User).filter(User.username == username).first() is not None

    def add(self, user: User) -> User:
        """Como `save`, pero sin confirmar la transacción: para quien crea la
        cuenta junto con otras filas que tienen que quedar o caer juntas."""
        self.db.add(user)
        self.db.flush()
        return user

    def coordinator_emails(self, center_id) -> list[str]:
        """Correos de la coordinación activa de un centro."""
        rows = (
            self.db.query(User.email)
            .filter(
                User.is_active.is_(True),
                User.center_id == center_id,
                User.center_role == "coordinator",
            )
            .all()
        )
        return [e for (e,) in rows]

    def display_names(self, user_ids: set) -> dict:
        """Nombre visible de cada cuenta: el nombre completo o, sin él, el
        usuario. Nunca el correo."""
        if not user_ids:
            return {}
        rows = (
            self.db.query(User.id, User.full_name, User.username)
            .filter(User.id.in_(user_ids))
            .all()
        )
        return {uid: (full or username or None) for uid, full, username in rows}

    # ── Gente de los centros, para el mapa (Fase 38) ─────────────────────────
    #
    # Solo id, centro, nombre visible, rol y si está activa; nunca el correo.
    # Nada de esto carga a toda la red: cifras agrupadas, un adelanto por grupo
    # con `row_number` y páginas por centro.

    def staff_counts(self) -> dict[tuple[UUID, str], tuple[int, int]]:
        """(centro, rol) → (total, activas)."""
        stmt = (
            select(
                User.center_id,
                User.center_role,
                func.count(),
                func.sum(case((User.is_active.is_(True), 1), else_=0)),
            )
            .where(*_staff_filter())
            .group_by(User.center_id, User.center_role)
        )
        return {(cid, role): (int(total), int(active or 0)) for cid, role, total, active in self.db.execute(stmt)}

    def staff_match_counts(self, pattern: str) -> dict[tuple[UUID, str], int]:
        """(centro, rol) → cuántas personas coinciden con la búsqueda."""
        stmt = (
            select(User.center_id, User.center_role, func.count())
            .where(*_staff_filter(), matches(_display_name(), pattern))
            .group_by(User.center_id, User.center_role)
        )
        return {(cid, role): int(n) for cid, role, n in self.db.execute(stmt)}

    def staff_preview(
        self, per_group: int, center_ids: set[UUID], pattern: str | None = None
    ) -> list[tuple[UUID, UUID, str | None, str, bool]]:
        """Las primeras `per_group` personas de cada (centro, rol), en orden de
        nombre; con `pattern`, las primeras que coinciden."""
        if not center_ids:
            return []
        conditions = [*_staff_filter(), User.center_id.in_(center_ids)]
        if pattern is not None:
            conditions.append(matches(_display_name(), pattern))
        rank = (
            func.row_number()
            .over(partition_by=(User.center_id, User.center_role), order_by=_name_order())
            .label("rank")
        )
        inner = (
            select(User.id, User.center_id, _display_name().label("name"), User.center_role, User.is_active, rank)
            .where(*conditions)
            .subquery()
        )
        stmt = (
            select(inner.c.id, inner.c.center_id, inner.c.name, inner.c.center_role, inner.c.is_active)
            .where(inner.c.rank <= per_group)
            .order_by(inner.c.center_id, inner.c.center_role, inner.c.rank)
        )
        return [(uid, cid, name, role, bool(active)) for uid, cid, name, role, active in self.db.execute(stmt)]

    def staff_page(
        self, center_id: UUID, role: str, pattern: str | None, offset: int, limit: int
    ) -> tuple[list[tuple[UUID, str | None, str, bool]], int]:
        """Una página de la gente de un centro con un rol, y el total."""
        conditions = [*_staff_filter(), User.center_id == center_id, User.center_role == role]
        if pattern is not None:
            conditions.append(matches(_display_name(), pattern))
        total = self.db.execute(select(func.count()).select_from(User).where(*conditions)).scalar_one()
        stmt = (
            select(User.id, _display_name(), User.center_role, User.is_active)
            .where(*conditions)
            .order_by(*_name_order())
            .offset(offset)
            .limit(limit)
        )
        rows = [(uid, name, r, bool(active)) for uid, name, r, active in self.db.execute(stmt)]
        return rows, int(total)

    def save(self, user: User) -> User:
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def commit(self) -> None:
        self.db.commit()
