"""Contraseña temporal: la que se manda por correo al crear o reiniciar una cuenta.

Viaja en claro por correo, así que tiene dos límites:

- **Solo sirve para cambiarla.** Mientras `must_change_password` esté activo, la
  API solo atiende lo necesario para cambiarla (`get_current_user`). La web y la
  app ya llevan a esa pantalla, pero un cliente no está obligado a hacerlo.
- **Caduca.** Pasado `TEMP_PASSWORD_TTL` ya no inicia sesión. Sin plazo, quien
  leyera ese correo meses después entraría.
"""

from datetime import datetime, timedelta, timezone

TEMP_PASSWORD_TTL = timedelta(days=7)


def temporary_password_deadline() -> datetime:
    return datetime.now(timezone.utc) + TEMP_PASSWORD_TTL


def temporary_password_expired(expires_at: datetime | None) -> bool:
    if expires_at is None:
        return False
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    return expires_at <= datetime.now(timezone.utc)
