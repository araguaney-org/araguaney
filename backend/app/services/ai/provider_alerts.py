"""Cuándo una falla del proveedor de IA tiene que despertar a alguien.

El proveedor falla de dos maneras que se parecen por fuera y no por dentro:

- **Pasajera**: un límite de tasa, un timeout, un 500 suyo. Se resuelve sola, y
  cada llamada ya cae a `AIUnavailable` sin romper la captura. Un aviso por cada
  una sería ruido.
- **De la cuenta**: sin créditos, llave inválida o revocada, modelo que ya no
  existe. No se resuelve sola: **todas** las llamadas van a fallar hasta que una
  persona entre a la consola del proveedor.

Hasta el 2026-11-28 las dos se registraban igual, como *warning*, que no llega a
Sentry ni a Slack. Ese día una medición destapó que la cuenta llevaba un tiempo
sin créditos con las cuatro capacidades encendidas en producción: cada
sugerencia fallaba en silencio y nadie se enteró. Este módulo separa la segunda
clase y la hace sonar, una vez por ventana del presupuesto de ruido.

La clasificación lee el código HTTP y el código de error del cuerpo, no las
clases del SDK: el adaptador es neutral de proveedor (`AI_BASE_URL`) y no todos
los compatibles con OpenAI levantan las mismas excepciones.
"""

from __future__ import annotations

import logging
import threading

logger = logging.getLogger(__name__)

# Códigos de error del cuerpo que significan "la cuenta no puede pagar".
# OpenAI usa los dos primeros; otros compatibles usan variantes de lo mismo.
_QUOTA_CODES = frozenset(
    {"insufficient_quota", "credit_balance_exhausted", "billing_hard_limit_reached"}
)

# Qué le pasa a la cuenta, en palabras de quien la tiene que arreglar.
_WHAT_TO_DO = {
    "quota": "La cuenta del proveedor se quedó sin créditos o llegó a su límite de facturación. Recargar en la consola del proveedor.",
    "auth": "El proveedor rechazó la llave (inválida, revocada o sin permisos). Revisar `AI_API_KEY`.",
    "model": "El proveedor no reconoce el modelo configurado. Revisar `AI_MODEL`.",
}


def _error_code(exc: Exception) -> str | None:
    """El `code` del cuerpo del error, venga como venga el SDK."""
    body = getattr(exc, "body", None)
    if isinstance(body, dict):
        error = body.get("error", body)
        if isinstance(error, dict) and error.get("code"):
            return str(error["code"])
    code = getattr(exc, "code", None)
    return str(code) if code else None


def classify_account_failure(exc: Exception) -> str | None:
    """`quota`, `auth` o `model` si la falla es de la cuenta; `None` si es pasajera."""
    status = getattr(exc, "status_code", None)
    code = _error_code(exc)

    if code in _QUOTA_CODES or status == 402:
        return "quota"
    if status in (401, 403):
        return "auth"
    if status == 404 or code == "model_not_found":
        return "model"
    return None


def report_account_failure(kind: str, exc: Exception) -> None:
    """Registra la falla como error y manda la alerta a Slack, sin bloquear.

    El `logger.error` es lo que llega a Sentry; su mensaje no lleva el texto de la
    excepción como parte fija para que todas las ocurrencias caigan en un solo
    issue. Slack sale en un hilo aparte: una llamada a la IA ya está en el camino
    de una petición, y la observabilidad nunca la puede frenar.
    """
    logger.error(
        "Falla de la cuenta del proveedor de IA (%s): todas las capacidades encendidas fallan hasta resolverla",
        kind,
        extra={"ai_provider_failure": kind, "detail": str(exc)[:300]},
    )
    threading.Thread(target=_send_alert, args=(kind, exc), daemon=True).start()


def _send_alert(kind: str, exc: Exception) -> None:
    try:
        from app.config import settings
        from app.utils.alert_budget import should_send
        from app.utils.slack import notify_slack_sync

        if not should_send(f"ai:provider:{kind}"):
            return
        notify_slack_sync(
            ":robot_face: *La IA dejó de funcionar* — "
            f"{_WHAT_TO_DO.get(kind, 'Revisar la cuenta del proveedor.')}\n"
            "Mientras tanto, cada capacidad encendida cae a «IA no disponible» y "
            "la captura sigue a mano.\n"
            f"```{type(exc).__name__}: {str(exc)[:300]}```",
            channel=settings.slack_alert_channel,
        )
    except Exception:
        logger.warning("No se pudo mandar la alerta de la cuenta de IA", exc_info=True)
