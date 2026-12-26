"""Qué token abre la API.

El backend firma con la misma llave dos clases de token: el de acceso y el
parcial del segundo factor (`scope: totp_pending`), que solo sirve para
`/auth/totp/challenge`. Si un lugar que lee el token no distingue las dos, el
parcial abre la API y el TOTP deja de proteger nada.

Los tokens de acceso llevan `typ: "access"` desde diciembre de 2026. Los
emitidos antes no traen `typ`; se aceptan mientras no lleven `scope`, para que
desplegar no saque a nadie de su sesión.
"""

ACCESS_TOKEN_TYPE = "access"


def is_access_token(claims: dict) -> bool:
    """True si las claims son de un token de acceso, no de uno parcial."""
    if claims.get("scope") is not None:
        return False
    return claims.get("typ", ACCESS_TOKEN_TYPE) == ACCESS_TOKEN_TYPE


def token_version(claims: dict) -> int:
    """Versión de sesión del token. Uno emitido antes de que existiera cuenta como 0."""
    value = claims.get("tv", 0)
    return value if isinstance(value, int) else -1
