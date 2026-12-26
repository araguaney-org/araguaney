"""Las solicitudes para abrir un centro no se guardan para siempre.

Llevan nombre, correo y teléfono de quien escribe. Sin purga se quedaban
indefinidamente, y el aviso de privacidad no las mencionaba (Fase 35, tarea 18):

- **Sin confirmar** (nadie abrió el correo): se borran a los 7 días.
- **Rechazadas**: se borran a los 90 días de la decisión, por si la persona
  vuelve a escribir o hay que revisar la decisión.
- **Aprobadas y en revisión**: se quedan. Una aprobada es el registro de cómo
  nació el centro y su contacto ya es una cuenta; una en revisión espera a
  alguien de la administración.
"""

import os
from datetime import datetime, timedelta, timezone

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")

import pytest  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.dialects.postgresql import JSONB  # noqa: E402
from sqlalchemy.ext.compiler import compiles  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402


@compiles(JSONB, "sqlite")
def _jsonb_as_json(element, compiler, **kw):  # noqa: ANN001, ANN003
    return "JSON"


from app.database import Base  # noqa: E402
from app.models.center_application import CenterApplication  # noqa: E402
from app.services.center_application_service import CenterApplicationService  # noqa: E402
from app.services.cron_heartbeat import CRON_MAX_AGE  # noqa: E402


@pytest.fixture
def db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


def _application(db, name: str, status: str, *, created_days_ago: int, reviewed_days_ago: int | None = None):
    now = datetime.now(timezone.utc)
    application = CenterApplication(
        center_name=name,
        country_code="MX",
        contact_name="Contacto",
        contact_email=f"{name}@ejemplo.test",
        status=status,
        created_at=now - timedelta(days=created_days_ago),
        reviewed_at=None if reviewed_days_ago is None else now - timedelta(days=reviewed_days_ago),
    )
    db.add(application)
    db.commit()
    return application


def _remaining(db) -> set[str]:
    return {a.center_name for a in db.query(CenterApplication).all()}


def test_unconfirmed_applications_go_after_seven_days(db):
    _application(db, "vieja", "PENDING_EMAIL", created_days_ago=8)
    _application(db, "reciente", "PENDING_EMAIL", created_days_ago=2)

    assert CenterApplicationService.purge(db) == 1
    assert _remaining(db) == {"reciente"}


def test_rejected_applications_go_ninety_days_after_the_decision(db):
    _application(db, "rechazada-vieja", "REJECTED", created_days_ago=200, reviewed_days_ago=91)
    _application(db, "rechazada-reciente", "REJECTED", created_days_ago=200, reviewed_days_ago=10)

    assert CenterApplicationService.purge(db) == 1
    assert _remaining(db) == {"rechazada-reciente"}


def test_approved_and_in_review_applications_stay(db):
    _application(db, "aprobada", "APPROVED", created_days_ago=400, reviewed_days_ago=390)
    _application(db, "en-revision", "PENDING_REVIEW", created_days_ago=60)

    assert CenterApplicationService.purge(db) == 0
    assert _remaining(db) == {"aprobada", "en-revision"}


def test_the_purge_cron_is_watched():
    """Sostiene un plazo publicado en el aviso de privacidad: si deja de correr,
    alguien tiene que enterarse."""
    from app import worker

    assert "purge_center_applications_cron" in CRON_MAX_AGE
    assert "purge_center_applications_cron" in worker._CRON_PROMISES
    assert any(
        getattr(job.coroutine, "__name__", "") == "purge_center_applications_cron"
        for job in worker.WorkerSettings.cron_jobs
    )
