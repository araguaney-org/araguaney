"""Lo que no puede faltar ni sobrar al arrancar en producción.

Hasta diciembre de 2026 estas dos cosas solo dejaban un aviso en el log:

- **Sin `ENCRYPTION_KEY`** las columnas cifradas (los secretos TOTP, entre otras)
  se cifraban con `SECRET_KEY`, la llave que firma los JWT. Rotar esa llave tras
  una filtración rompería el descifrado de cada usuario con segundo factor.
- **Con `DEBUG`** FastAPI devuelve trazas completas en las respuestas de error.

En producción ahora tumban el arranque: un despliegue que no levanta se nota
enseguida; uno que levanta mal, no. Fuera de producción siguen siendo avisos.
Railway marca el entorno con `RAILWAY_ENVIRONMENT_NAME`.
"""

import os

from app.config import settings


def is_production() -> bool:
    return os.environ.get("RAILWAY_ENVIRONMENT_NAME") == "production"


def assert_production_safe() -> None:
    if not is_production():
        return
    if not settings.encryption_key:
        raise RuntimeError(
            "ENCRYPTION_KEY es obligatoria en producción: sin ella las columnas "
            "cifradas usan SECRET_KEY y rotarla rompería su descifrado."
        )
    if settings.debug:
        raise RuntimeError("DEBUG no puede estar activo en producción.")
