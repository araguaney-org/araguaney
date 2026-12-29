from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_national_admin
from app.models.center import Center
from app.models.user import User
from app.schemas.center import (
    CenterCreate,
    CenterManagerAssign,
    CenterManagerOut,
    CenterOut,
    CenterUpdate,
    TimezoneOptions,
)
from app.schemas.center_map import CenterMapCenter, CenterPeoplePage, StaffRole
from app.services.center_manager_service import CenterManagerService
from app.services.center_map_service import CenterMapService
from app.services.center_scope import writable_center_ids
from app.services.center_service import CenterService
from app.utils.cloudflare import get_client_ip
from app.utils.center_time import timezones_for_country
from app.utils.rate_limit import limiter

router = APIRouter(prefix="/centers", tags=["centers"])


def _with_access(db: Session, actor: User, centers: list[Center]) -> list[CenterOut]:
    """Marca en cada centro si quien consulta lo opera (Fase 37)."""
    writable = writable_center_ids(db, actor)
    return [
        CenterOut.model_validate(c).model_copy(
            update={"can_manage": writable is None or c.id in writable}
        )
        for c in centers
    ]


@router.get("", response_model=list[CenterOut])
@limiter.limit("60/minute")
def list_centers(
    request: Request,
    active_only: bool = False,
    country_code: str | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_national_admin),
):
    # Toda la administración nacional ve todos los centros (Fase 37); el país
    # es un filtro que se pide, no un límite. `can_manage` dice cuáles opera.
    centers = CenterService(db).list_centers(active_only=active_only, country_code=country_code)
    return _with_access(db, current_user, centers)


@router.get("/timezones", response_model=TimezoneOptions)
@limiter.limit("60/minute")
def list_timezones(
    request: Request,
    country_code: str | None = Query(None, min_length=2, max_length=2),
    _: User = Depends(require_national_admin),
):
    """Zonas IANA de un país (todas, sin país) para el formulario del centro.

    Va antes de `/{center_id}`: si no, la ruta la tomaría como un id.
    """
    code = country_code.upper() if country_code else None
    return TimezoneOptions(country_code=code, timezones=timezones_for_country(code))


@router.get("/map", response_model=list[CenterMapCenter])
@limiter.limit("60/minute")
def center_map(
    request: Request,
    q: str | None = Query(None, max_length=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_national_admin),
):
    """Toda la red de un vistazo, solo lectura (Fase 38): cada centro con sus
    responsables, sus cifras y un adelanto de su gente. `q` busca centros y
    personas en la base. Va antes de `/{center_id}` por la misma razón que
    `/timezones`."""
    return CenterMapService(db).build(current_user, q)


@router.get("/{center_id}/people", response_model=CenterPeoplePage)
@limiter.limit("120/minute")
def center_people(
    request: Request,
    center_id: UUID,
    role: StaffRole = Query(...),
    q: str | None = Query(None, max_length=100),
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    _: User = Depends(require_national_admin),
):
    """La gente de un centro por páginas, para el «+N más» del mapa (Fase 38).
    Solo nombre, rol y si está activa: el detalle sigue en Equipo."""
    return CenterMapService(db).people_page(center_id, role, q, offset, limit)


@router.get("/{center_id}", response_model=CenterOut)
@limiter.limit("60/minute")
def get_center(
    request: Request,
    center_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_national_admin),
):
    return _with_access(db, current_user, [CenterService(db).get_center(center_id)])[0]


@router.post("", response_model=CenterOut, status_code=201)
@limiter.limit("20/hour")
def create_center(
    request: Request,
    data: CenterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_national_admin),
):
    return CenterService(db).create_center(data, current_user)


@router.patch("/{center_id}", response_model=CenterOut)
@limiter.limit("30/minute")
def update_center(
    request: Request,
    center_id: UUID,
    data: CenterUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_national_admin),
):
    # Editar un centro que no se tiene asignado lo frena `app/utils/write_scope.py`.
    return CenterService(db).update_center(center_id, data)


# ── Quién lleva cada centro (Fase 37) ────────────────────────────────────────


@router.get("/{center_id}/managers", response_model=list[CenterManagerOut])
@limiter.limit("60/minute")
def list_center_managers(
    request: Request,
    center_id: UUID,
    db: Session = Depends(get_db),
    _: User = Depends(require_national_admin),
):
    return CenterManagerService(db).list_managers(center_id)


@router.post("/{center_id}/managers", response_model=list[CenterManagerOut])
@limiter.limit("30/hour")
def assign_center_manager(
    request: Request,
    center_id: UUID,
    data: CenterManagerAssign,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_national_admin),
):
    return CenterManagerService(db).assign(center_id, data.email, current_user, get_client_ip(request))


@router.delete("/{center_id}/managers/{user_id}", response_model=list[CenterManagerOut])
@limiter.limit("30/hour")
def remove_center_manager(
    request: Request,
    center_id: UUID,
    user_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_national_admin),
):
    return CenterManagerService(db).unassign(center_id, user_id, current_user, get_client_ip(request))
