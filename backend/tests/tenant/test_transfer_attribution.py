"""Dónde cuentan las cajas transferidas entre centros (Fase 36, tarea 6).

La regla, decidida con la operación:

- **Al recibirlas, cuentan en el destino.** El origen conserva el registro (la
  captura donde se recibieron, la transferencia y el historial de cada caja),
  pero ya no le suman: salieron de su anaquel.
- **En tránsito no cuentan en ningún centro.** Desde que el origen despacha hasta
  que el destino recibe, la caja va en el camión: no está en el anaquel de nadie.
  Se cuenta aparte, como "en tránsito".
- **La campaña viaja con la caja** (`boxes.campaign_id`). Así el reporte de
  campaña del destino no depende de la captura del origen, que con RLS activo no
  vería (y que no debe ver: lleva los datos del donante de otro centro).
"""

from datetime import date, timedelta

from app.models.transfer import Transfer, TransferItem
from app.repositories.aggregate_repository import AggregateRepository
from app.repositories.report_repository import ReportRepository


def _units(rows) -> int:
    return sum(r["total_units"] for r in rows)


def _move(world, status: str) -> None:
    """La caja sellada de A viaja a B en una transferencia con `status`."""
    box = world.a["box"]
    transfer = Transfer(from_center_id=world.center_a.id, to_center_id=world.center_b.id,
                        status=status, initiated_by=world.coordinator_a.id)
    world.db.add(transfer)
    world.db.flush()
    world.db.add(TransferItem(transfer_id=transfer.id, box_id=box.id))
    if status == "RECEIVED":
        box.center_id = world.center_b.id
    world.db.commit()


def test_a_box_takes_its_campaign_from_its_capture(world):
    assert world.a["box"].campaign_id == world.campaign.id


def test_a_received_box_counts_in_the_destination_and_not_the_origin(world):
    repo = AggregateRepository(world.db)
    before_a = _units(repo.stock_by_category(center_id=world.center_a.id))
    before_b = _units(repo.stock_by_category(center_id=world.center_b.id))

    _move(world, "RECEIVED")

    moved = world.a["box"].quantity
    assert _units(repo.stock_by_category(center_id=world.center_a.id)) == before_a - moved
    assert _units(repo.stock_by_category(center_id=world.center_b.id)) == before_b + moved


def test_the_destination_campaign_report_includes_the_received_box(world):
    reports = ReportRepository(world.db)
    start, end = date.today() - timedelta(days=1), date.today() + timedelta(days=1)
    def units() -> int:
        rows = reports.by_category(world.campaign.id, world.center_b.id, start, end)
        return sum(r["unit_count"] for r in rows)

    before = units()
    _move(world, "RECEIVED")
    after = units()
    assert after == before + world.a["box"].quantity


def test_a_box_in_transit_counts_nowhere_and_shows_apart(world):
    repo = AggregateRepository(world.db)
    before_a = _units(repo.stock_by_category(center_id=world.center_a.id))
    before_b = _units(repo.stock_by_category(center_id=world.center_b.id))

    _move(world, "IN_TRANSIT")

    moved = world.a["box"].quantity
    assert _units(repo.stock_by_category(center_id=world.center_a.id)) == before_a - moved
    assert _units(repo.stock_by_category(center_id=world.center_b.id)) == before_b
    assert repo.summary_totals()["boxes_in_transit"] == 1
    assert repo.summary_totals(center_id=world.center_a.id)["boxes_in_transit"] == 1
    assert repo.summary_totals(center_id=world.center_b.id)["boxes_in_transit"] == 1


def test_the_studio_center_view_does_not_count_a_box_in_transit(world):
    from app.repositories.center_repository import CenterRepository

    def sealed_at_a() -> int:
        overview = CenterRepository(world.db).studio_overview()
        row = next(r for r in overview if r["id"] == world.center_a.id)
        return row["sealed_boxes"]

    before = sealed_at_a()
    _move(world, "IN_TRANSIT")
    assert sealed_at_a() == before - 1
