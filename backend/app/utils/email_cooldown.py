"""Espera mínima antes de mandar otra confirmación al mismo correo.

Sin espera, quien conoce una dirección podía pedir una confirmación tras otra y
usar el dominio del proyecto para llenar el buzón de un tercero, gastar la cuota
de correo y dañar la reputación del remitente.

**El valor vive solo en el entorno** (`EMAIL_RESEND_COOLDOWN_MINUTES`), como el
umbral de volumen (app/utils/volume.py): el repositorio es público y una espera
publicada se calcula para rodearla. Sin valor, o con basura, no hay espera: una
variable mal escrita no puede impedir que alguien confirme su donación.
"""

import os
from datetime import datetime, timedelta, timezone

_ENV = "EMAIL_RESEND_COOLDOWN_MINUTES"


def _cooldown() -> timedelta | None:
    raw = os.environ.get(_ENV)
    if not raw:
        return None
    try:
        minutes = float(raw)
    except ValueError:
        return None
    return timedelta(minutes=minutes) if minutes > 0 else None


def sent_too_recently(last_sent_at: datetime | None) -> bool:
    """True si el último correo salió dentro de la espera configurada."""
    cooldown = _cooldown()
    if cooldown is None or not isinstance(last_sent_at, datetime):
        return False
    if last_sent_at.tzinfo is None:
        last_sent_at = last_sent_at.replace(tzinfo=timezone.utc)
    return datetime.now(timezone.utc) - last_sent_at < cooldown
