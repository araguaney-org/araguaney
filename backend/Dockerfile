# Imagen base fijada por digest: la etiqueta `3.12-slim` se mueve sola, el digest
# no. Dependabot (ecosistema docker) propone el nuevo cuando sale un parche.
# ---- builder: installs deps (may pull build tools) ----
FROM python:3.12-slim@sha256:df5f432ededef71dda688441d1e57f631b2427541ac6cce5cf65da41745d3f76 AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# ---- final: clean slim image, no build artifacts ----
FROM python:3.12-slim@sha256:df5f432ededef71dda688441d1e57f631b2427541ac6cce5cf65da41745d3f76
WORKDIR /app

# System deps required by WeasyPrint (manifest PDF generation)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpango-1.0-0 libpangocairo-1.0-0 libcairo2 libgif-dev fonts-liberation \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /install /usr/local
COPY . .

# La aplicación no corre como root: una falla en WeasyPrint o en cualquier
# dependencia queda dentro de un usuario sin privilegios. Los archivos siguen
# siendo de root y solo legibles para él; lo único que escribe es /tmp y su
# propio HOME (la caché de fuentes de fontconfig).
RUN useradd --create-home --uid 10001 --shell /usr/sbin/nologin app
USER app

# Run Alembic migrations before starting the server.
# The retry loop handles the rare case where the DB isn't ready yet at container start.
# On Railway, the DB is guaranteed up before the service starts — the loop is just a safety net.
# Workers: 2 × vCPUs + 1 (Railway starter = 1 vCPU → 2 workers is safe for memory)
# Sin log de acceso: la ruta lleva el token de gestión de una donación
# (/manage/{token}). Railway registra las peticiones por su cuenta.
CMD ["sh", "-c", "until alembic upgrade head; do echo 'DB not ready, retrying in 3s...'; sleep 3; done && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 2 --log-level info --no-access-log"]
