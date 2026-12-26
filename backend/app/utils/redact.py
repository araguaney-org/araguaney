"""Quitar correos y tokens de un texto antes de que salga a una alerta o un log.

El token de gestión de una donación viaja en la ruta (`/manage/{token}`) y en
la verificación de correo (`?token=`), y un error de base de datos puede traer
el correo de quien dona. Esos textos terminaban en Slack, en el log y en Sentry.

Se conservan los UUID y los códigos de caja: sirven para depurar y no abren
nada. Un token es una cadena larga de caracteres de URL que no tiene forma de
UUID.
"""

import re

_EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
_LONG_RUN = re.compile(r"[A-Za-z0-9_-]{24,}")
_UUID = re.compile(r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}")


def _token_or_uuid(match: re.Match) -> str:
    value = match.group(0)
    return value if _UUID.fullmatch(value) else "[token]"


def redact(text: str) -> str:
    """El mismo texto sin correos ni tokens."""
    if not text:
        return text
    return _LONG_RUN.sub(_token_or_uuid, _EMAIL.sub("[correo]", text))
