import uuid
from sqlalchemy import BigInteger, Boolean, CheckConstraint, Column, ForeignKey, Integer, String, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"
    # Una administración nacional ve todos los centros: con un centro asignado,
    # `tenant_scope` la dejaba ver todo y RLS la habría limitado a uno (Fase 36).
    __table_args__ = (
        CheckConstraint(
            "center_role IS DISTINCT FROM 'national_admin' OR center_id IS NULL",
            name="ck_users_national_admin_without_center",
        ),
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, nullable=False, index=True)
    username = Column(String, unique=True, nullable=False, index=True)
    full_name = Column(String, nullable=True)
    hashed_password = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)

    # Status
    is_active = Column(Boolean, nullable=False, server_default="true")
    is_verified = Column(Boolean, nullable=False, server_default="false")
    # Quién desactivó la cuenta. Sirve para que nadie deshaga la decisión de un
    # rol superior (ver `app/services/center_scope.py`). NULL en una cuenta
    # inactiva: desactivada antes de existir el campo, desde Studio.
    deactivated_by = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL", name="fk_users_deactivated_by"),
        nullable=True,
    )
    verification_token = Column(String, nullable=True)

    # Role & plan
    role = Column(String, nullable=False, server_default="user")  # user | admin | superadmin
    plan = Column(String, nullable=False, server_default="free")  # free | pro

    # OAuth
    registered_provider = Column(String, nullable=True)  # google | github | etc.

    # Password reset. Guarda el SHA-256 del token, nunca el token en claro: un
    # respaldo de la base no debe entregar enlaces de restablecimiento usables.
    reset_password_token = Column(String, nullable=True)
    reset_password_token_expires_at = Column(DateTime, nullable=True)

    # Versión de las sesiones. Viaja en cada token de acceso (`tv`) y sube cuando
    # la contraseña cambia o la cuenta se desactiva: un token con otra versión
    # deja de valer en ese momento, sin esperar a que caduque. Ver
    # app/services/session_revocation.py.
    token_version = Column(Integer, nullable=False, server_default="0")

    # Login lockout — resets to 0 on successful login
    login_attempts = Column(Integer, nullable=False, server_default="0")
    lockout_until = Column(DateTime, nullable=True)

    # Domain: acopio tenant membership
    center_id = Column(UUID(as_uuid=True), ForeignKey("centers.id", ondelete="SET NULL"), nullable=True, index=True)
    center_role = Column(String, nullable=True)  # national_admin | coordinator | volunteer
    # ISO 3166-1 alpha-2. For national_admin, scopes which centers they see
    # by default (Team page's center selector) — null means "see all" (no
    # country assigned yet). For coordinator/volunteer this is informational
    # today; their own center already has its own country_code.
    country_code = Column(String(2), nullable=True)

    # Invitation / forced password change
    # `default=False` además del `server_default`: en SQLite (las pruebas) el
    # default del servidor se guarda como el texto 'false', que se lee como True.
    must_change_password = Column(Boolean, nullable=False, default=False, server_default="false")
    # Hasta cuándo vale la contraseña temporal que se mandó por correo. Pasado el
    # plazo ya no inicia sesión: hay que pedir que la reinicien. Ver
    # app/services/temporary_password.py.
    temp_password_expires_at = Column(DateTime(timezone=True), nullable=True)

    # Legal — Fase 13 tarea 3 (LFPDPPP)
    accepted_terms_at = Column(DateTime(timezone=True), nullable=True)
    accepted_terms_version = Column(String, nullable=True)

    # 2FA / TOTP
    totp_secret = Column(String, nullable=True)        # Fernet-encrypted base32 secret
    totp_enabled = Column(Boolean, nullable=False, default=False, server_default="false")
    totp_backup_codes = Column(String, nullable=True)  # JSON array of bcrypt-hashed codes
    # Último paso de tiempo TOTP aceptado: un código ya usado no vale otra vez.
    totp_last_step = Column(BigInteger, nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True, onupdate=func.now())

    @property
    def must_accept_terms(self) -> bool:
        return self.accepted_terms_version != self.current_terms_version

    @property
    def current_terms_version(self) -> str:
        """La versión vigente de los términos, la que hay que mandar al aceptar.

        No es un dato del usuario sino de la plataforma; vive aquí para que
        `UserOut` la lea igual que `must_accept_terms`.
        """
        from app.legal import CURRENT_TERMS_VERSION
        return CURRENT_TERMS_VERSION
