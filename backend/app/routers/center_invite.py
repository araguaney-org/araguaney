"""Invitaciones de centro (enlace / QR) y solicitudes para unirse.

Las rutas públicas reciben el token en el **cuerpo**, nunca en la URL: un token
en la ruta queda escrito en cada registro de acceso por el que pase la petición
(Cloudflare, Railway), y el token es lo único que hace falta para entrar.

Turnstile se valida en el proxy de Next.js, el mismo patrón que las solicitudes
de centro; el backend añade el límite de tasa. Ninguna de estas rutas se
cachea: la respuesta depende del token y una revocación tiene que verse en el
acto.
"""

from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.center_invite import CenterInvite
from app.models.user import User
from app.schemas.center_invite import (
    CenterInviteCreate,
    CenterInviteCreatedOut,
    CenterInviteOut,
    CenterJoinRequestOut,
    CenterJoinRequestReject,
    InvitePublicOut,
    InviteTokenIn,
    JoinRequestConfirmIn,
    JoinRequestConfirmOut,
    JoinRequestCreate,
    JoinRequestSubmitOut,
)
from app.services.center_invite_service import CenterInviteService, invite_status, join_url
from app.utils.rate_limit import limiter
from app.dependencies import require_signed_frontend

router = APIRouter(tags=["center-invites"])


def _invite_out(invite: CenterInvite) -> CenterInviteOut:
    return CenterInviteOut(
        id=invite.id,
        center_id=invite.center_id,
        label=invite.label,
        requires_approval=invite.requires_approval,
        expires_at=invite.expires_at,
        max_uses=invite.max_uses,
        use_count=invite.use_count,
        revoked_at=invite.revoked_at,
        created_at=invite.created_at,
        status=invite_status(invite),
    )


# ── Público ──────────────────────────────────────────────────────────────────

@router.post("/public/center-invites/lookup", response_model=InvitePublicOut)
@limiter.limit("30/minute")
def lookup_invite(request: Request, data: InviteTokenIn, db: Session = Depends(get_db)):
    return CenterInviteService(db).lookup(data.token)


@router.post("/public/center-invites/accept", response_model=JoinRequestSubmitOut, status_code=201,
    # Solo desde el sitio, que verifica Turnstile antes de llamar.
    dependencies=[Depends(require_signed_frontend)],
)
@limiter.limit("5/hour")
def accept_invite(
    request: Request,
    data: JoinRequestCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    join_request = CenterInviteService(db).submit(data, background_tasks)
    return {"status": join_request.status}


@router.post("/public/center-join-requests/confirm", response_model=JoinRequestConfirmOut)
@limiter.limit("20/hour")
def confirm_join_request(
    request: Request,
    data: JoinRequestConfirmIn,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    return CenterInviteService(db).confirm(data.token, data.password, background_tasks)


# ── Coordinación ─────────────────────────────────────────────────────────────
# El permiso fino (qué centro) lo decide el servicio: coordinación del propio
# centro, administración nacional de su país, superadmin.

@router.post(
    "/centers/{center_id}/invites", response_model=CenterInviteCreatedOut, status_code=201
)
@limiter.limit("30/hour")
def create_invite(
    request: Request,
    center_id: UUID,
    data: CenterInviteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    invite, token, center_name = CenterInviteService(db).create_invite(center_id, current_user, data)
    return CenterInviteCreatedOut(
        **_invite_out(invite).model_dump(),
        token=token,
        join_url=join_url(token),
        center_name=center_name,
    )


@router.get("/centers/{center_id}/invites", response_model=list[CenterInviteOut])
@limiter.limit("60/minute")
def list_invites(
    request: Request,
    center_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return [_invite_out(i) for i in CenterInviteService(db).list_invites(center_id, current_user)]


@router.post("/centers/{center_id}/invites/{invite_id}/revoke", response_model=CenterInviteOut)
@limiter.limit("60/minute")
def revoke_invite(
    request: Request,
    center_id: UUID,
    invite_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _invite_out(CenterInviteService(db).revoke_invite(center_id, invite_id, current_user))


@router.post("/centers/{center_id}/invites/{invite_id}/reactivate", response_model=CenterInviteOut)
@limiter.limit("60/minute")
def reactivate_invite(
    request: Request,
    center_id: UUID,
    invite_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _invite_out(
        CenterInviteService(db).reactivate_invite(center_id, invite_id, current_user)
    )


@router.get("/centers/{center_id}/join-requests", response_model=list[CenterJoinRequestOut])
@limiter.limit("60/minute")
def list_join_requests(
    request: Request,
    center_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return CenterInviteService(db).list_pending(center_id, current_user)


@router.post(
    "/centers/{center_id}/join-requests/{request_id}/approve",
    response_model=CenterJoinRequestOut,
)
@limiter.limit("60/minute")
def approve_join_request(
    request: Request,
    center_id: UUID,
    request_id: UUID,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return CenterInviteService(db).approve(center_id, request_id, current_user, background_tasks)


@router.post(
    "/centers/{center_id}/join-requests/{request_id}/reject",
    response_model=CenterJoinRequestOut,
)
@limiter.limit("60/minute")
def reject_join_request(
    request: Request,
    center_id: UUID,
    request_id: UUID,
    data: CenterJoinRequestReject,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return CenterInviteService(db).reject(
        center_id, request_id, current_user, data.reason, background_tasks
    )
