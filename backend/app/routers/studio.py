import secrets
from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, Query, Request
from sqlalchemy.orm import Session

from app.arq_pool import enqueue
from app.database import get_db
from app.dependencies import get_current_superadmin, get_current_user, require_user_manager
from app.models.user import User
from app.repositories.audit_repository import AuditRepository
from app.repositories.campaign_repository import CampaignRepository
from app.repositories.product_type_repository import ProductTypeRepository
from app.repositories.user_campaign_repository import UserCampaignRepository
from app.repositories.user_repository import UserRepository
from app.schemas.product_type import ProductTypeOut
from app.schemas.studio import (
    AIUsageReportOut,
    AuditListOut,
    AuditLogOut,
    StudioCenterDemoPatch,
    StudioCenterOut,
    StudioUserCreate,
    StudioUserPatch,
)
from app.schemas.user_domain import UserOut, CENTER_ROLES
from app.services.ai.usage_report import build_report
from app.services.user_admin_scope import (
    ensure_can_assign_role,
    ensure_can_manage,
    resolve_center_id,
    scope_audit_query,
    scope_user_query,
)
from app.services.auth_service import AuthService
from app.services.session_revocation import revoke_all_sessions
from app.services.center_manager_service import CenterManagerService
from app.services.center_service import CenterService
from app.schemas.center import CenterManagerAssign, CenterManagerOut
from app.services.temporary_password import temporary_password_deadline
from app.utils.audit import fire_audit
from app.utils.cloudflare import get_client_ip
from app.utils.errors import api_error
from app.schemas.common import MessageOut
from app.utils.rate_limit import limiter

router = APIRouter(prefix="/studio", tags=["studio"])


# ── Users ─────────────────────────────────────────────────────────────────────

@router.get("/users", response_model=list[UserOut])
@limiter.limit("60/minute")
def list_users(
    request: Request,
    center_id: UUID | None = Query(None),
    center_role: str | None = Query(None),
    is_active: bool | None = Query(None),
    q: str | None = Query(None, max_length=100, description="Busca en nombre, usuario y correo"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    actor: User = Depends(require_user_manager),
):
    from sqlalchemy import or_, select
    # La operación nacional no ve cuentas de plataforma ni a sus pares.
    stmt = scope_user_query(select(User), actor)
    if center_id is not None:
        stmt = stmt.where(User.center_id == center_id)
    if center_role is not None:
        stmt = stmt.where(User.center_role == center_role)
    if is_active is not None:
        stmt = stmt.where(User.is_active == is_active)
    term = (q or "").strip()
    if term:
        # `%` y `_` del texto se escapan: quien busca "a_b" busca eso, no un
        # comodín. La búsqueda va sobre lo que el alcance ya permite ver.
        escaped = term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        pattern = f"%{escaped}%"
        stmt = stmt.where(
            or_(
                User.full_name.ilike(pattern, escape="\\"),
                User.username.ilike(pattern, escape="\\"),
                User.email.ilike(pattern, escape="\\"),
            )
        )
    stmt = stmt.order_by(User.created_at.desc()).limit(limit).offset(offset)
    return list(db.execute(stmt).scalars().all())


def _country_required():  # noqa: ANN202 — HTTPException
    """Toda administración nacional lleva país (Fase 37): de él sale qué
    solicitudes de centro nuevo le llegan. Sin país antes veía "todos", y eso
    nadie lo había decidido."""
    return api_error(
        "COUNTRY_REQUIRED",
        "Una administración nacional necesita país",
        field="country_code",
    )


@router.post("/users", response_model=UserOut, status_code=201)
@limiter.limit("20/hour")
def create_user(
    request: Request,
    data: StudioUserCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(require_user_manager),
):
    if data.center_role not in CENTER_ROLES:
        raise api_error("INVALID_ROLE", "Rol de centro inválido", field="center_role")
    ensure_can_assign_role(admin, data.center_role)
    # Una administración nacional ve todos los centros: nunca lleva uno (Fase 36,
    # y la base lo exige con un CHECK).
    center_id = (
        None if data.center_role == "national_admin" else resolve_center_id(admin, data.center_id)
    )
    if data.center_role == "national_admin" and not data.country_code:
        raise _country_required()

    repo = UserRepository(db)
    if repo.email_exists(data.email):
        raise api_error("EMAIL_TAKEN", "Este correo ya está registrado", field="email")
    if repo.username_exists(data.username):
        raise api_error("USERNAME_TAKEN", "Este nombre de usuario ya está en uso", field="username")

    raw_password = data.password or secrets.token_urlsafe(12)
    user = repo.save(User(
        email=data.email,
        username=data.username,
        full_name=data.full_name,
        hashed_password=AuthService.hash_password(raw_password),
        is_verified=True,
        must_change_password=True,
        temp_password_expires_at=temporary_password_deadline(),
        center_id=center_id,
        center_role=data.center_role,
        country_code=data.country_code,
    ))

    # Auto-assign to Donaciones Generales
    general = CampaignRepository(db).find_general()
    if general:
        UserCampaignRepository(db).assign(user.id, general.id, assigned_by_id=admin.id)

    AuditRepository(db).log(
        "USER_INVITED",
        "user",
        user_id=admin.id,
        entity_id=str(user.id),
        extra={"email": user.email, "center_role": user.center_role},
        ip=get_client_ip(request),
    )
    db.commit()
    enqueue(background_tasks, "send_invitation_email_task", user.email, user.username, raw_password)
    return user


@router.post("/users/{user_id}/reinvite", status_code=200, response_model=MessageOut)
@limiter.limit("10/hour")
def reinvite_user(
    request: Request,
    user_id: UUID,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    admin: User = Depends(require_user_manager),
):
    repo = UserRepository(db)
    user = repo.find_by_id(user_id)
    if not user:
        raise api_error("NOT_FOUND", "User not found", status_code=404)
    ensure_can_manage(admin, user)
    if not user.is_active:
        raise api_error("ACCOUNT_DISABLED", "No se puede reinvitar a una cuenta deshabilitada", status_code=400)

    raw_password = secrets.token_urlsafe(12)
    user.hashed_password = AuthService.hash_password(raw_password)
    user.must_change_password = True
    user.temp_password_expires_at = temporary_password_deadline()
    # Reiniciar la contraseña cierra las sesiones: si se reinicia porque la
    # cuenta se comprometió, la sesión robada no puede sobrevivir.
    revoke_all_sessions(db, user)

    AuditRepository(db).log(
        "USER_REINVITED",
        "user",
        user_id=admin.id,
        entity_id=str(user.id),
        extra={"email": user.email},
        ip=get_client_ip(request),
    )
    db.commit()
    enqueue(background_tasks, "send_invitation_email_task", user.email, user.username, raw_password)
    return {"message": "Invitation sent"}


@router.patch("/users/{user_id}", response_model=UserOut)
@limiter.limit("30/hour")
def patch_user(
    request: Request,
    user_id: UUID,
    data: StudioUserPatch,
    db: Session = Depends(get_db),
    admin: User = Depends(require_user_manager),
):
    repo = UserRepository(db)
    user = repo.find_by_id(user_id)
    if not user:
        raise api_error("NOT_FOUND", "User not found", status_code=404)
    ensure_can_manage(admin, user)
    if data.center_role is not None and data.center_role not in CENTER_ROLES:
        raise api_error("INVALID_ROLE", "Rol de centro inválido", field="center_role")
    # Ni ascender a alguien ni dejarlo sin centro: las dos cosas fabrican una
    # cuenta de administración nacional por la puerta de atrás.
    ensure_can_assign_role(admin, data.center_role)

    before = {"center_role": user.center_role, "is_active": user.is_active}
    if data.center_id is not None:
        user.center_id = data.center_id
    if data.center_role is not None:
        user.center_role = data.center_role
    if user.center_role == "national_admin" and user.center_id is not None:
        if data.center_id is not None:
            raise api_error(
                "NATIONAL_ADMIN_WITHOUT_CENTER",
                "Una administración nacional no tiene centro",
                field="center_id",
            )
        user.center_id = None
    if data.is_active is not None:
        if data.is_active != user.is_active:
            # Quién desactivó: la coordinación no puede deshacerlo desde su centro.
            user.deactivated_by = None if data.is_active else admin.id
        if not data.is_active and user.is_active:
            # Desactivar cierra las sesiones para siempre: reactivar después no
            # debe resucitar las de antes.
            revoke_all_sessions(db, user)
        user.is_active = data.is_active
    if data.full_name is not None:
        user.full_name = data.full_name
    if data.country_code is not None:
        user.country_code = data.country_code
    if user.center_role == "national_admin" and not user.country_code:
        raise _country_required()

    AuditRepository(db).log(
        "USER_UPDATED",
        "user",
        user_id=admin.id,
        entity_id=str(user.id),
        extra={"before": before, "after": {"center_role": user.center_role, "is_active": user.is_active}},
        ip=get_client_ip(request),
    )
    db.commit()
    db.refresh(user)
    return user


# ── Centros de demostración ─────────────────────────────────────────────────

@router.get("/centers", response_model=list[StudioCenterOut])
@limiter.limit("30/minute")
def list_studio_centers(
    request: Request,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_superadmin),
):
    """Todos los centros, de todos los países, con su marca de demostración."""
    return CenterService(db).studio_overview()


@router.patch("/centers/{center_id}", response_model=StudioCenterOut)
@limiter.limit("30/hour")
def set_center_demo(
    request: Request,
    center_id: UUID,
    data: StudioCenterDemoPatch,
    db: Session = Depends(get_db),
    actor: User = Depends(get_current_superadmin),
):
    """Marca un centro como de demostración, o lo devuelve a real.

    Es de `superadmin` y no de la administración nacional: decide qué cuenta
    en las cifras públicas y nacionales, y quien administra la operación no
    debería poder sacar de esas cifras a un centro que le incomoda.
    """
    return CenterService(db).set_demo(
        center_id, data.is_demo, actor_id=actor.id, ip=get_client_ip(request)
    )


# ── Quién lleva cada centro (Fase 37) ────────────────────────────────────────

@router.get("/centers/{center_id}/managers", response_model=list[CenterManagerOut])
@limiter.limit("30/minute")
def list_studio_center_managers(
    request: Request,
    center_id: UUID,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_superadmin),
):
    return CenterManagerService(db).list_managers(center_id)


@router.post("/centers/{center_id}/managers", response_model=list[CenterManagerOut])
@limiter.limit("30/hour")
def assign_studio_center_manager(
    request: Request,
    center_id: UUID,
    data: CenterManagerAssign,
    db: Session = Depends(get_db),
    actor: User = Depends(get_current_superadmin),
):
    return CenterManagerService(db).assign(center_id, data.email, actor, get_client_ip(request))


@router.delete("/centers/{center_id}/managers/{user_id}", response_model=list[CenterManagerOut])
@limiter.limit("30/hour")
def remove_studio_center_manager(
    request: Request,
    center_id: UUID,
    user_id: UUID,
    db: Session = Depends(get_db),
    actor: User = Depends(get_current_superadmin),
):
    """La plataforma sí puede dejar un centro sin responsables."""
    return CenterManagerService(db).unassign(center_id, user_id, actor, get_client_ip(request))


# ── Audit ─────────────────────────────────────────────────────────────────────

@router.get("/audit", response_model=AuditListOut)
@limiter.limit("30/minute")
def list_audit(
    request: Request,
    entity_type: str | None = Query(None),
    entity_id: str | None = Query(None, max_length=64),
    user_id: UUID | None = Query(None),
    from_date: datetime | None = Query(None),
    to_date: datetime | None = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    actor: User = Depends(require_user_manager),
):
    items, total = AuditRepository(db).list(
        entity_type=entity_type,
        entity_id=entity_id,
        user_id=user_id,
        from_date=from_date,
        to_date=to_date,
        limit=limit,
        offset=offset,
        # Lo operativo entero; de las entradas sobre cuentas, solo las que esta
        # persona puede gestionar.
        scope=lambda stmt: scope_audit_query(db, stmt, actor),
    )
    return AuditListOut(items=items, total=total, limit=limit, offset=offset)


# ── Gasto de IA (Fase 23, task 3) ────────────────────────────────────────────

@router.get("/ai-usage", response_model=AIUsageReportOut)
@limiter.limit("30/minute")
def ai_usage_report(
    request: Request,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_superadmin),
):
    """Cuánto lleva gastado la IA este mes, por capacidad y por día.

    Solo lee. Encender o apagar una capacidad se hace en las variables de
    entorno: un panel que también pudiera cambiarlo sería una segunda fuente de
    verdad sobre el mismo interruptor.

    Es de `superadmin` porque el gasto es de la plataforma, no de un centro.
    """
    return AIUsageReportOut(**build_report(db))


# ── Product type promotion ─────────────────────────────────────────────────────

@router.post("/product-types/{pt_id}/promote", response_model=ProductTypeOut)
@limiter.limit("20/minute")
def promote_product_type(
    request: Request,
    background_tasks: BackgroundTasks,
    pt_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_superadmin),
):
    """Promote a campaign-scoped product type to global (campaign_id → NULL)."""
    pt_repo = ProductTypeRepository(db)
    pt = pt_repo.find_by_id(pt_id)
    if not pt:
        raise api_error("PRODUCT_TYPE_NOT_FOUND", "Product type not found", status_code=404)
    if pt.campaign_id is None:
        raise api_error("ALREADY_GLOBAL", "Product type is already in the global catalog", status_code=409)
    from_campaign_id = str(pt.campaign_id)
    pt_repo.promote(pt_id)
    pt_repo.commit()
    fire_audit(
        background_tasks, "PRODUCT_TYPE_PROMOTED", "product_type",
        user_id=current_user.id, entity_id=str(pt_id), ip=get_client_ip(request),
        metadata={"from_campaign_id": from_campaign_id, "promoted_by": str(current_user.id)},
    )
    return pt_repo.find_by_id(pt_id)
