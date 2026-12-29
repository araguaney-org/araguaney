import uuid as _uuid

from fastapi import Query, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
import jwt

from app.database import get_db
from app.config import settings
from app.models.user import User
from app.repositories.token_denylist_repository import TokenDenylistRepository
from app.repositories.user_repository import UserRepository
from app.utils.access_token import is_access_token, token_version
from app.utils.cloudflare import internal_signature_state
from app.utils.rls import rls_center_for, set_rls_center
from app.utils.write_scope import WRITE_ACTOR_KEY, enable_write_scope

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/v1/auth/login")


# Lo único que atiende la API mientras una cuenta tenga contraseña temporal: ver
# quién es, cambiarla, aceptar los documentos legales, registrar el teléfono para
# avisos y cerrar sesión. La web y la app llevan a esa pantalla, pero un cliente no
# está obligado a hacerlo; el servidor sí lo exige (app/services/temporary_password.py).
_ALLOWED_WITH_TEMPORARY_PASSWORD = frozenset({
    ("GET", "/v1/auth/me"),
    ("GET", "/v1/auth/me/profile"),
    ("PATCH", "/v1/auth/me/password"),
    ("POST", "/v1/auth/me/accept-terms"),
    ("POST", "/v1/auth/logout"),
    ("POST", "/v1/devices"),
    ("POST", "/v1/devices/unregister"),
})


def get_current_user(
    request: Request,
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail={"code": "UNAUTHORIZED", "message": "Could not validate credentials", "field": None, "meta": None},
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        raw_user_id: str | None = payload.get("sub")
        jti: str | None = payload.get("jti")
        if raw_user_id is None or jti is None:
            raise credentials_exception
        # El token parcial del 2FA está firmado con la misma llave: sin esto,
        # tener la contraseña bastaría para saltarse el segundo factor.
        if not is_access_token(payload):
            raise credentials_exception
        # Parse here so a malformed sub is a 401, not a DB error deeper down
        # (Postgres coerces str→uuid implicitly; other dialects don't).
        user_id = _uuid.UUID(raw_user_id)
    except (jwt.PyJWTError, ValueError):
        raise credentials_exception

    if TokenDenylistRepository(db).is_denied(jti):
        raise credentials_exception

    user = UserRepository(db).find_by_id(user_id)
    if not user:
        raise credentials_exception
    # La contraseña cambió o la cuenta se desactivó después de emitir este
    # token (app/services/session_revocation.py): ya no vale.
    if token_version(payload) != (user.token_version or 0):
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "ACCOUNT_DISABLED", "message": "La cuenta está deshabilitada", "field": None, "meta": None},
        )
    if user.must_change_password and (request.method, request.url.path) not in _ALLOWED_WITH_TEMPORARY_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "code": "PASSWORD_CHANGE_REQUIRED",
                "message": "Cambia tu contraseña temporal antes de continuar",
                "field": None,
                "meta": None,
            },
        )

    # Desde aquí la sesión ve lo que la cuenta puede ver según la base, no según
    # el token: un claim viejo no amplía ni recorta nada (app/utils/rls.py).
    set_rls_center(db, rls_center_for(user))
    # La administración nacional ve todo pero escribe solo en sus centros
    # asignados (Fase 37). Se limpia para el resto: en las pruebas una misma
    # sesión atiende peticiones de varias cuentas.
    if user.center_role == "national_admin" and user.role != "superadmin":
        enable_write_scope(db, user.id)
    else:
        db.info.pop(WRITE_ACTOR_KEY, None)
    return user


def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ("admin", "superadmin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "FORBIDDEN", "message": "Admin access required", "field": None, "meta": None},
        )
    return current_user


def get_current_superadmin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "FORBIDDEN", "message": "Superadmin access required", "field": None, "meta": None},
        )
    return current_user


# ── Domain role guards ─────────────────────────────────────────────────────────

def require_user_manager(current_user: User = Depends(get_current_user)) -> User:
    """Quien puede administrar cuentas: la plataforma o la operación nacional.

    Las dos entran por aquí y **ven cosas distintas**; el alcance no se decide
    en esta puerta sino en `app.services.user_admin_scope`, que es donde viven
    juntas todas las reglas de quién puede tocar a quién.
    """
    if current_user.role == "superadmin" or current_user.center_role == "national_admin":
        return current_user
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail={"code": "FORBIDDEN", "message": "User management access required", "field": None, "meta": None},
    )


def require_national_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.center_role != "national_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "FORBIDDEN", "message": "National admin access required", "field": None, "meta": None},
        )
    return current_user


def require_coordinator(current_user: User = Depends(get_current_user)) -> User:
    if current_user.center_role not in ("coordinator", "national_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "FORBIDDEN", "message": "Coordinator access required", "field": None, "meta": None},
        )
    return current_user


def require_center_role(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.center_role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "FORBIDDEN", "message": "Center role required", "field": None, "meta": None},
        )
    return current_user


def require_application_reviewer(current_user: User = Depends(get_current_user)) -> User:
    """Center-application queue: national_admin (their country) or superadmin (all)."""
    if current_user.center_role != "national_admin" and current_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "FORBIDDEN", "message": "Reviewer access required", "field": None, "meta": None},
        )
    return current_user


def reviewer_country_scope(current_user: User) -> str | None:
    """Country filter for a reviewer: superadmin sees all (None); national_admin
    is scoped to their own country_code."""
    return None if current_user.role == "superadmin" else current_user.country_code


def tenant_scope(current_user: User = Depends(get_current_user)) -> _uuid.UUID | None:
    """Returns center_id for scoped queries; None for national_admin (sees all).

    Falla cerrado: un voluntario o una coordinación **sin centro** no ve todo,
    no ve nada. Pasa de verdad, no es teórico: `users.center_id` es
    `ON DELETE SET NULL`, así que borrar un centro deja a su gente con NULL, y
    `None` aquí significa "todos los centros".
    """
    if current_user.center_role == "national_admin":
        return None
    if current_user.center_role in ("volunteer", "coordinator") and current_user.center_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "code": "NO_CENTER_ASSIGNED",
                "message": "Tu cuenta no tiene un centro asignado",
                "field": None,
                "meta": None,
            },
        )
    return current_user.center_id


def list_center_scope(
    center_id: _uuid.UUID | None = Query(
        None,
        description=(
            "Filtra por un centro. Solo cuenta para quien ve todos los centros "
            "(administración nacional, superadmin); para el resto se ignora y "
            "se usa su propio centro."
        ),
    ),
    scope: _uuid.UUID | None = Depends(tenant_scope),
) -> _uuid.UUID | None:
    """El centro por el que se filtra un listado.

    Nunca amplía lo que alguien ve: quien tiene centro sigue viendo solo el suyo
    aunque nombre otro. Solo estrecha la vista de quien ya ve todos, que es el
    mismo alcance que `from_center_id` en las transferencias.
    """
    if scope is None and center_id is not None:
        return center_id
    return scope


def resolve_write_center_id(current_user: User, requested_center_id: _uuid.UUID | None) -> _uuid.UUID:
    """Write-side counterpart to tenant_scope: every create endpoint needs a
    concrete center_id, never None. national_admin has no home center, so
    they must pass one explicitly in the request body; everyone else always
    uses their own (a coordinator/volunteer can never write to a center
    other than their own, regardless of what they send in the body).
    """
    from app.utils.errors import api_error

    if current_user.center_role == "national_admin":
        if requested_center_id is None:
            raise api_error(
                "CENTER_REQUIRED",
                "national_admin must specify a center_id",
                field="center_id",
                status_code=400,
            )
        return requested_center_id
    if not current_user.center_id:
        raise api_error("NO_CENTER", "User has no center assigned", status_code=400)
    return current_user.center_id


def require_signed_frontend(request: Request) -> None:
    """Las escrituras públicas que mandan correo vienen solo del sitio.

    El servidor de Next verifica Turnstile y luego llama a la API firmando con
    `INTERNAL_API_SECRET` (`X-Internal-Auth`). Sin esta exigencia, cualquiera
    llamaba a la API directo, se saltaba Turnstile y usaba el dominio del
    proyecto para mandar correos a terceros. La app nativa no usa estas rutas.

    Se enciende con `REQUIRE_SIGNED_PUBLIC_WRITES`. Encendido pero sin secreto no
    hay firma posible: se ignora, para no cerrar los formularios por un error de
    configuración (y `internal_signature_state` ya lo deja en el log).
    """
    if not settings.require_signed_public_writes or not settings.internal_api_secret:
        return
    if internal_signature_state(request) != "valid":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "code": "SIGNED_REQUEST_REQUIRED",
                "message": "Usa el formulario del sitio",
                "field": None,
                "meta": None,
            },
        )
