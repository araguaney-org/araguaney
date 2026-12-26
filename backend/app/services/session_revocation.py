"""Cerrar todas las sesiones de una persona.

Se llama cuando cambia la contraseña (por su mano, por restablecimiento o porque
una administración la reinicia) y cuando la cuenta se desactiva. Hace dos cosas,
y las dos hacen falta:

- Revoca los refresh tokens, que rotan y en la práctica no caducan.
- Sube `users.token_version`. Cada token de acceso lleva la versión con la que
  se emitió, y `get_current_user` rechaza la que ya no coincide: así un token de
  acceso robado muere en ese momento y no cuando venza.

No confirma la transacción: quien llama la cierra junto con el resto del cambio,
para que nunca quede una contraseña nueva con las sesiones viejas vivas.
"""

from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.refresh_token_repository import RefreshTokenRepository


def revoke_all_sessions(db: Session, user: User) -> int:
    """Invalida toda sesión abierta de `user`. Devuelve cuántos refresh revocó."""
    user.token_version = (user.token_version or 0) + 1
    return RefreshTokenRepository(db).revoke_all_for_user(user.id)
