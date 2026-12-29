"""Candado de escritura por centro para la administración nacional (Fase 37).

La administración nacional ve todos los centros, pero solo opera los que tiene
asignados (`app/models/center_manager.py`). Hay más de sesenta rutas que
escriben; revisar la asignación en cada una sería la regla copiada sesenta
veces, y la ruta sesenta y uno se escribiría sin ella. Por eso la revisión vive
en un solo lugar, igual que RLS: antes de cada `flush`, cada fila que se crea,
cambia o borra se mira contra los centros asignados.

- `get_current_user` activa el candado con `enable_write_scope` solo para la
  administración nacional. Superadmin, voluntariado, coordinación, rutas
  públicas, el worker y los scripts no lo llevan: los tres primeros ya escriben
  solo donde deben por otra vía, y los demás no actúan a nombre de nadie.
- `_CENTER_OF` dice de qué centro es cada fila. Lo que no aparece ahí no tiene
  centro que proteger (catálogo, campañas, bitácora, exportes, solicitudes a la
  administración nacional) y pasa sin revisión.
- Una fila hija (el evento de una caja, la línea de una recepción) es del centro
  de su padre. Sin esto, registrar un hito o un incidente sobre el envío de otro
  centro pasaría: esas rutas agregan la hija sin tocar al padre.
- Un centro **nuevo** se puede crear, y quien lo crea queda asignado en la misma
  transacción. Por eso los centros creados en la sesión cuentan como propios.

Lo que se revisa es el valor **actual** de la fila. Una caja que llega por
transferencia cambia de centro al recibirla, y lo que importa es que quien la
recibe opere el destino.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
from uuid import UUID

from sqlalchemy import event, inspect, select
from sqlalchemy.orm import Session

from app.models.box import Box
from app.models.box_code_reservation import BoxCodeReservation
from app.models.center import Center
from app.models.center_invite import CenterInvite, CenterJoinRequest
from app.models.center_manager import CenterManager
from app.models.donation import Donation, DonationEvent, DonationItem, DonationPhoto
from app.models.donor import Donor
from app.models.events import BoxEvent, PalletEvent, ShipmentEvent
from app.models.incident import Incident
from app.models.intake import Intake
from app.models.pallet import Pallet
from app.models.reception import ReceptionLine, ReceptionPalletWeight, ShipmentReception
from app.models.risk_review import RiskReview
from app.models.shipment import Shipment
from app.models.transfer import Transfer, TransferEvent, TransferItem
from app.models.user import User
from app.models.user_campaign import UserCampaign

WRITE_ACTOR_KEY = "write_scope_actor_id"
_CREATED_CENTERS_KEY = "write_scope_created_centers"

# Una fila puede pertenecer a varios centros (una transferencia es del origen y
# del destino). Basta con operar **uno** de ellos.
CentersOf = Callable[[Session, object], Iterable[UUID | None]]


def _own(column: str) -> CentersOf:
    return lambda _db, obj: (getattr(obj, column),)


def _via(parent_model: type, fk: str) -> CentersOf:
    def resolve(db: Session, obj: object) -> Iterable[UUID | None]:
        parent_id = getattr(obj, fk)
        if parent_id is None:
            return ()
        with db.no_autoflush:
            parent = db.get(parent_model, parent_id)
        if parent is None:
            return ()
        return _CENTER_OF[parent_model](db, parent)

    return resolve


def _transfer_centers(db: Session, obj: Transfer) -> Iterable[UUID | None]:
    """Una transferencia nueva la manda el origen; después, cualquiera de los
    dos lados la toca (el destino la recibe)."""
    if obj in db.new:
        return (obj.from_center_id,)
    return (obj.from_center_id, obj.to_center_id)


_CENTER_OF: dict[type, CentersOf] = {
    Center: _own("id"),
    CenterManager: _own("center_id"),
    User: _own("center_id"),
    Intake: _own("center_id"),
    Box: _own("center_id"),
    Pallet: _own("center_id"),
    Shipment: _own("center_id"),
    RiskReview: _own("center_id"),
    BoxCodeReservation: _own("center_id"),
    CenterInvite: _own("center_id"),
    CenterJoinRequest: _own("center_id"),
    Donor: _own("center_id"),
    Donation: _own("received_center_id"),
    Transfer: lambda db, obj: _transfer_centers(db, obj),
    # Sumar o quitar a alguien de una campaña es gestionar a esa persona.
    UserCampaign: _via(User, "user_id"),
    BoxEvent: _via(Box, "box_id"),
    PalletEvent: _via(Pallet, "pallet_id"),
    ShipmentEvent: _via(Shipment, "shipment_id"),
    Incident: _via(Shipment, "shipment_id"),
    ShipmentReception: _via(Shipment, "shipment_id"),
    ReceptionLine: _via(ShipmentReception, "reception_id"),
    ReceptionPalletWeight: _via(ShipmentReception, "reception_id"),
    TransferItem: _via(Transfer, "transfer_id"),
    TransferEvent: _via(Transfer, "transfer_id"),
    DonationItem: _via(Donation, "donation_id"),
    DonationPhoto: _via(Donation, "donation_id"),
    DonationEvent: _via(Donation, "donation_id"),
}


# Filas cuyo centro **anterior** también hay que operar para cambiarlo. Mover a
# una persona de un centro ajeno a uno propio sería quedársela. Las cajas no
# están aquí: al recibir una transferencia cambian de centro, y quien las recibe
# opera el destino, no el origen.
_PREVIOUS_CENTER_MATTERS: dict[type, str] = {User: "center_id"}


def enable_write_scope(session: Session, actor_id: UUID) -> None:
    """Acota las escrituras de esta sesión a los centros asignados de `actor_id`."""
    session.info[WRITE_ACTOR_KEY] = actor_id


def _writable(session: Session, actor_id: UUID) -> frozenset[UUID]:
    # Import tardío: center_scope importa modelos que importan app.database.
    from app.services.center_scope import assigned_center_ids

    with session.no_autoflush:
        assigned = assigned_center_ids(session, actor_id)
    return assigned | session.info.get(_CREATED_CENTERS_KEY, frozenset())


def _violates(session: Session, obj: object, writable: frozenset[UUID]) -> bool:
    centers_of = _CENTER_OF.get(type(obj))
    if centers_of is None:
        return False
    previous = _PREVIOUS_CENTER_MATTERS.get(type(obj))
    if previous is not None and obj not in session.new and _previous_center_violates(session, obj, previous, writable):
        return True
    centers = [c for c in centers_of(session, obj) if c is not None]
    # Sin centro no hay nada que proteger aquí: una donación que nadie ha
    # recibido, un donante que se registró solo, la propia cuenta de la
    # administración nacional.
    return bool(centers) and not any(c in writable for c in centers)


def _previous_center_violates(session: Session, obj: object, column: str, writable: frozenset[UUID]) -> bool:
    history = inspect(obj).attrs[column].history
    if not history.has_changes():
        return False
    old = list(history.deleted)
    if not old:
        # El valor anterior no estaba cargado (la fila expiró antes del
        # cambio): se lee de la base en vez de suponer que no había.
        model = type(obj)
        with session.no_autoflush:
            old = [session.execute(select(getattr(model, column)).where(model.id == obj.id)).scalar_one_or_none()]
    return any(c is not None and c not in writable for c in old)


@event.listens_for(Session, "before_flush")
def _check_writes(session: Session, flush_context, instances) -> None:  # noqa: ANN001
    actor_id = session.info.get(WRITE_ACTOR_KEY)
    if actor_id is None:
        return
    candidates = [
        obj
        for obj in (*session.new, *session.dirty, *session.deleted)
        if type(obj) in _CENTER_OF
        # Un centro nuevo se puede crear; su id puede no existir todavía.
        and not (isinstance(obj, Center) and obj in session.new)
        and (obj in session.new or obj in session.deleted or session.is_modified(obj))
    ]
    if not candidates:
        return
    writable = _writable(session, actor_id)
    if any(_violates(session, obj, writable) for obj in candidates):
        from app.services.center_scope import not_assigned_error

        raise not_assigned_error()


@event.listens_for(Session, "after_flush")
def _remember_created_centers(session: Session, flush_context) -> None:  # noqa: ANN001
    if session.info.get(WRITE_ACTOR_KEY) is None:
        return
    created = {obj.id for obj in session.new if isinstance(obj, Center)}
    if created:
        previous = session.info.get(_CREATED_CENTERS_KEY, frozenset())
        session.info[_CREATED_CENTERS_KEY] = previous | created
