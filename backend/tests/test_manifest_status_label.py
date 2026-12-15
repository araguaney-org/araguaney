"""El manifiesto imprime el estado con su nombre en español, no con el código.

El documento va en español de punta a punta (cabeceras, leyenda, pie). Un
`SHIPPED` en medio de eso se lee como un descuido justo en el papel que revisa
la aduana. Los nombres son los mismos que usa el panel, para que el estado diga
lo mismo en la pantalla y en el documento.
"""

from datetime import datetime, timezone
from decimal import Decimal
from io import BytesIO

import pytest

from app.utils.manifest import (
    ManifestBoxRow,
    ManifestData,
    ManifestPalletSection,
    TransferManifestData,
    render_manifest_html,
    render_transfer_manifest_html,
    shipment_status_label,
    transfer_status_label,
)


def _box() -> ManifestBoxRow:
    return ManifestBoxRow(
        code="BX-1", display_name="Agua 1L", category="WATER", inn_name=None,
        strength=None, batch=None, expiry_date=None, quantity=10, unit="piezas",
        weight_kg=Decimal("10"),
    )


def _shipment(status: str) -> ManifestData:
    return ManifestData(
        shipment_id="x", destination="Caracas", carrier=None, reference="EN-1",
        status=status, closed_at=datetime.now(timezone.utc),
        pallets=[ManifestPalletSection(code="TM-1", boxes=[_box()])],
    )


@pytest.mark.parametrize(
    ("status", "label"),
    [
        ("OPEN", "Abierto"),
        ("CLOSED", "Cerrado"),
        ("SHIPPED", "Despachado"),
        ("DELIVERED", "Entregado"),
        ("RECONCILED", "Recepción registrada"),
    ],
)
def test_shipment_status_has_spanish_label(status: str, label: str):
    assert shipment_status_label(status) == label


@pytest.mark.parametrize(
    ("status", "label"),
    [
        ("REQUESTED", "Solicitada"),
        ("APPROVED", "Aprobada"),
        ("IN_TRANSIT", "En tránsito"),
        ("RECEIVED", "Recibida"),
        ("REJECTED", "Rechazada"),
    ],
)
def test_transfer_status_has_spanish_label(status: str, label: str):
    assert transfer_status_label(status) == label


def test_unknown_status_falls_back_to_the_code():
    """Un estado nuevo sin traducir sale como código, no rompe el documento."""
    assert shipment_status_label("ON_HOLD") == "ON_HOLD"
    assert transfer_status_label("ON_HOLD") == "ON_HOLD"


def test_shipment_manifest_html_prints_the_label_not_the_code():
    html = render_manifest_html(_shipment("SHIPPED"))
    assert "Despachado" in html
    assert "SHIPPED" not in html


def test_transfer_manifest_html_prints_the_label_not_the_code():
    html = render_transfer_manifest_html(TransferManifestData(
        transfer_id="t", from_center="A", to_center="B", status="IN_TRANSIT",
        created_at=datetime.now(timezone.utc), boxes=[_box()],
    ))
    assert "En tránsito" in html
    assert "IN_TRANSIT" not in html


def test_shipment_manifest_xlsx_prints_the_label_not_the_code():
    from openpyxl import load_workbook

    from app.utils.manifest_xlsx import generate_manifest_xlsx

    sheet = load_workbook(BytesIO(generate_manifest_xlsx(_shipment("SHIPPED")))).active
    values = [cell for row in sheet.iter_rows(values_only=True) for cell in row]
    assert "Despachado" in values
    assert "SHIPPED" not in values
