"""Qué administración nacional lleva cada centro (Fase 37).

Toda la administración nacional **ve** todos los centros; solo **opera** los que
tiene asignados: dar de alta gente, invitar, activar o desactivar cuentas,
capturar, despachar, editar los datos del centro. Un centro puede llevarlo más
de una persona, y una persona varios centros.

Es una asignación y no "quien lo creó" a propósito: la gente se va, y un centro
cuyo único dueño posible dejó el proyecto quedaría sin nadie que lo opere. Quien
crea un centro (o aprueba su solicitud) queda asignado; a partir de ahí, el
superadmin o cualquier administración ya asignada agrega o quita a otras.

La regla que lee esta tabla vive en `app/services/center_scope.py` y la hace
cumplir `app/utils/write_scope.py` en cada escritura.
"""

from sqlalchemy import Column, DateTime, ForeignKey, Index, func
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class CenterManager(Base):
    __tablename__ = "center_managers"

    center_id = Column(
        UUID(as_uuid=True), ForeignKey("centers.id", ondelete="CASCADE"), primary_key=True
    )
    user_id = Column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    # Quién hizo la asignación. NULL en las que sembró la migración y en las de
    # una cuenta que ya no existe.
    assigned_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    __table_args__ = (
        # "¿Qué centros llevo?" se pregunta en cada petición de la
        # administración nacional; la llave primaria empieza por el centro.
        Index("ix_center_managers_user", "user_id"),
    )
