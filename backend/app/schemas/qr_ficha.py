"""Public QR ficha schemas — no PII, safe to cache at Cloudflare edge."""
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from app.schemas._base import StrictModel


class QrEventOut(StrictModel):
    from_status: str | None
    to_status: str
    # Presente solo en hitos logísticos (Fase 22): el evento no cambió de estado,
    # anotó que algo ocurrió en el camino.
    milestone: str | None = None
    note: str | None
    ts: datetime


class OperationalEventOut(QrEventOut):
    """Un evento de caja, tarima o envío visto desde el panel: dice quién lo hizo.

    Solo el nombre visible, nunca el correo. Es un esquema aparte de
    `QrEventOut` a propósito: ese también responde en la ficha pública del QR,
    y el nombre de quien selló una caja no es algo que un desconocido con el
    código deba ver. `None` si la cuenta ya no existe o se anonimizó.
    """

    actor_name: str | None = None


def with_actor_names(db, events: list) -> list[OperationalEventOut]:
    """Los eventos con el nombre de quien los hizo, en una sola consulta."""
    from app.repositories.user_repository import UserRepository

    names = UserRepository(db).display_names({e.user_id for e in events if e.user_id})
    return [
        OperationalEventOut(
            from_status=e.from_status,
            to_status=e.to_status,
            milestone=getattr(e, "milestone", None),
            note=e.note,
            ts=e.ts,
            actor_name=names.get(e.user_id) if e.user_id else None,
        )
        for e in events
    ]


class QrBoxFicha(StrictModel):
    kind: Literal["box"] = "box"
    code: str
    status: str
    # Product info
    display_name: str
    category: str
    inn_name: str | None
    strength: str | None
    form: str | None
    # Batch / expiry
    batch: str | None
    expiry_date: date | None
    # Quantity / weight
    quantity: int
    unit: str
    weight_kg: Decimal | None
    # Context
    center_name: str
    campaign_name: str | None
    sealed_at: datetime | None
    created_at: datetime
    # History
    # Dato del envío, no de la pieza: lo despachado sigue congelado (Fase 22).
    delivered: bool = False
    delivered_at: datetime | None = None
    events: list[QrEventOut]


class QrPalletBoxRow(StrictModel):
    display_name: str
    category: str
    quantity: int
    unit: str
    weight_kg: Decimal | None


class QrPalletFicha(StrictModel):
    kind: Literal["pallet"] = "pallet"
    code: str
    status: str
    center_name: str
    box_count: int
    total_weight_kg: Decimal | None
    closed_at: datetime | None
    created_at: datetime
    boxes: list[QrPalletBoxRow]
    # Dato del envío, no de la pieza: lo despachado sigue congelado (Fase 22).
    delivered: bool = False
    delivered_at: datetime | None = None
    events: list[QrEventOut]
