"""
Cloudflare integration utilities.

- get_client_ip: reads the real visitor IP from CF-Connecting-IP (set by
  Cloudflare on every proxied request), falling back to X-Forwarded-For and
  then request.client.host for local/non-proxied environments.
"""

import hmac
import ipaddress

from fastapi import Request

from app.config import settings

# El servidor de Next (Vercel) llama a la API directo a Railway, sin pasar por
# Cloudflare, así que la IP que ve el backend es la de salida de Vercel: la misma
# para todos los visitantes. Next manda la del visitante en este encabezado,
# firmado con INTERNAL_API_SECRET, que solo conocen Vercel y Railway. Sin la firma
# correcta se ignora; si no, cualquiera elegiría su propia IP.
CLIENT_IP_HEADER = "X-Client-IP"
INTERNAL_AUTH_HEADER = "X-Internal-Auth"


def _signed_client_ip(request: Request) -> str | None:
    secret = settings.internal_api_secret
    if not secret:
        return None
    presented = request.headers.get(INTERNAL_AUTH_HEADER, "")
    if not hmac.compare_digest(presented.encode(), secret.encode()):
        return None
    raw = (request.headers.get(CLIENT_IP_HEADER) or "").strip()
    try:
        return str(ipaddress.ip_address(raw))
    except ValueError:
        return None


def get_client_ip(request: Request) -> str:
    """Return the real visitor IP address.

    Priority:
    1. X-Client-IP signed with INTERNAL_API_SECRET — server-side calls from Next
    2. CF-Connecting-IP  — set by Cloudflare, cannot be spoofed when proxied
    3. X-Forwarded-For   — first entry (original client), set by most proxies
    4. request.client.host — direct connection (local dev / non-proxied)
    """
    signed = _signed_client_ip(request)
    if signed:
        return signed

    cf_ip = request.headers.get("CF-Connecting-IP")
    if cf_ip:
        return cf_ip.strip()

    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()

    if request.client:
        return request.client.host

    return "unknown"
