import uuid
from sqlalchemy import Boolean, Column, String, DateTime, Index, false, true
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.database import Base


class Center(Base):
    __tablename__ = "centers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    address = Column(String, nullable=True)
    contact_name = Column(String, nullable=True)
    contact_email = Column(String, nullable=True)
    contact_phone = Column(String, nullable=True)
    country_code = Column(String(2), nullable=True)   # ISO 3166-1 alpha-2
    # Identidad del centro como emisor de documentos de transporte (Fase 21).
    # La captura el national_admin y Araguaney solo la imprime: no se valida el
    # formato, porque un RFC, un RIF y un EIN no se parecen en nada.
    legal_name = Column(String, nullable=True)
    tax_id = Column(String, nullable=True)
    state_name = Column(String, nullable=True)
    # Zona IANA del centro (Fase 27): dónde se corta su día en reportes y en la
    # fecha de captura. Vacía = UTC, el comportamiento previo a la fase. Se
    # valida contra zoneinfo al escribir (`app.utils.center_time`).
    timezone = Column(String(64), nullable=True)
    is_active = Column(Boolean, nullable=False, server_default="true")
    # Centro de demostración o de pruebas. Opera igual que cualquier otro (su
    # coordinación ve todo lo suyo), pero no cuenta: queda fuera del panel
    # público "qué falta", de los totales nacionales, de los reportes sin
    # centro y de la lista pública de centros para donar. Sus datos se
    # conservan para capturas y demostraciones. Solo el superadmin lo marca,
    # desde /studio/centers. La regla vive en `app/repositories/demo_centers.py`.
    is_demo = Column(Boolean, nullable=False, server_default=false())
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True, onupdate=func.now())

    # Índices creados por migraciones. Se declaran aquí para que el modelo y
    # el esquema coincidan: sin esto, `alembic revision --autogenerate`
    # propone borrarlos. El CI lo vigila con `alembic check`.
    __table_args__ = (
        Index("ix_centers_active", "id", postgresql_where=(is_active == true()), sqlite_where=(is_active == true())),
        Index("ix_centers_country_code", "country_code"),
        Index("ix_centers_is_active", "is_active"),
    )
