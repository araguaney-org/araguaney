"""Rate limiting: por usuario cuando hay sesión, por IP cuando no.

Limitar solo por IP rompe en dos escenarios que este proyecto sí tiene:

- **CGNAT móvil.** Varias personas de la misma operadora comparten una IPv4
  pública. Con clave por IP, el intake de una deja sin cupo a las demás. Es el
  caso que más importa de cara a la app nativa (Fase futura), donde el tráfico
  llega por Cloudflare con la IP real del cliente.
- **Los route handlers de Vercel.** Llaman al backend desde el servidor de
  Vercel, así que todas esas peticiones comparten la IP de egreso de Vercel;
  con clave por IP caerían en la misma cubeta. Como reenvían el `Authorization`
  del usuario, la clave por `sub` las separa correctamente. Las anónimas (login,
  formularios públicos) no traen sesión: para esas, el servidor de Next manda la
  IP del visitante firmada con `INTERNAL_API_SECRET` (ver `get_client_ip`).

IPv6 se limita por /64, no por dirección: una /64 es lo mínimo que recibe un
cliente, y con una cubeta por dirección bastaría con rotar dentro de ella.

Cuando la petición trae un token válido se limita por el usuario del token; las
rutas anónimas (login, público) siguen por IP, que es donde tiene sentido. La
firma del token se verifica: sin eso, un cliente podría inventar un `sub` para
repartir su carga entre muchas cubetas y evadir el límite.

El contador vive en Redis cuando hay (`redis_url`), para que sobreviva a un
deploy y se comparta entre réplicas; sin Redis cae a memoria del proceso. Si
Redis está configurado pero inalcanzable, `in_memory_fallback_enabled` deja que
el proceso siga limitando en memoria en vez de tumbar cada petición: falla
abierto hacia el servicio, en línea con la política de observabilidad.
"""

import ipaddress

import jwt
from slowapi import Limiter

from app.config import settings
from app.utils.cloudflare import get_client_ip


# Rutas de terceros exentas del modo Cloudflare-only (se autentican con su propia
# firma). Su límite es un techo de gasto de la ruta, no uno por cliente: sin
# pasar por Cloudflare, la IP que dicen traer se puede inventar, y con una cubeta
# por IP bastaría con cambiarla en cada petición.
_SHARED_BUCKET_PREFIXES = ("/webhooks/",)


def rate_limit_key(request) -> str:
    """Clave de rate limiting: `user:<sub>` con token válido, `ip:<ip>` si no."""
    path = request.url.path
    if path.startswith(_SHARED_BUCKET_PREFIXES):
        return f"route:{path}"
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth[len("Bearer "):].strip()
        try:
            payload = jwt.decode(
                token, settings.secret_key, algorithms=[settings.algorithm]
            )
            sub = payload.get("sub")
            if sub:
                return f"user:{sub}"
        except jwt.PyJWTError:
            # Token vencido, mal firmado o basura: se limita por IP, sin fallar.
            pass
    return f"ip:{_rate_limit_address(get_client_ip(request))}"


def _rate_limit_address(ip: str) -> str:
    """IPv6 se limita por /64: es lo mínimo que recibe un solo cliente, y si cada
    dirección tuviera su propio límite bastaría con rotar dentro de la /64."""
    try:
        address = ipaddress.ip_address(ip)
    except ValueError:
        return ip
    if address.version == 6:
        # `::ffff:1.2.3.4` es una IPv4 escrita como IPv6 (socket de doble pila):
        # truncarla a /64 metería a todas las IPv4 en la misma cubeta.
        if address.ipv4_mapped is not None:
            return str(address.ipv4_mapped)
        return str(ipaddress.ip_network(f"{address}/64", strict=False))
    return ip


limiter = Limiter(
    key_func=rate_limit_key,
    storage_uri=settings.redis_url or "memory://",
    in_memory_fallback_enabled=True,
)
