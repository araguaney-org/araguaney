"""Lo que solo se ve contra un Postgres de verdad.

Las pruebas corren sobre SQLite (ver CLAUDE.md, "Las pruebas corren sobre
SQLite"), y el cambio de driver a psycopg 3 vive justo en esa brecha: psycopg 3
manda los parámetros aparte al servidor, y Postgres no acepta parámetros en
`SET`. Un `SET LOCAL x = :valor` que con psycopg2 funcionaba revienta con
psycopg 3, y ninguna prueba sobre SQLite lo nota.

Se saltan si `TEST_POSTGRES_URL` no está definida. Para correrlas:

    docker run -d --name pg-test -e POSTGRES_PASSWORD=test -p 55432:5432 postgres:16
    TEST_POSTGRES_URL=postgresql://postgres:test@localhost:55432/postgres pytest tests/test_postgres_driver.py
"""

import os
from types import SimpleNamespace

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

from app.database import sqlalchemy_url

PG_URL = os.environ.get("TEST_POSTGRES_URL")

pytestmark = pytest.mark.skipif(not PG_URL, reason="TEST_POSTGRES_URL no definida")


@pytest.fixture
def pg_session(monkeypatch):
    engine = create_engine(sqlalchemy_url(PG_URL))
    Session = sessionmaker(bind=engine)
    monkeypatch.setattr("app.database.SessionLocal", Session)
    yield Session
    engine.dispose()


def test_engine_uses_psycopg3():
    engine = create_engine(sqlalchemy_url(PG_URL))
    try:
        assert engine.dialect.driver == "psycopg"
        with engine.connect() as conn:
            assert conn.execute(text("SELECT 1")).scalar() == 1
    finally:
        engine.dispose()


@pytest.mark.parametrize("center_id", ["*", "", "7b0f0a2e-5c1d-4c8e-9a51-2f3d0c6b9e11"])
def test_the_rls_center_holds_on_every_transaction(pg_session, center_id):
    """El centro de RLS se aplica en **cada** transacción de la sesión, también
    después de un `commit`, y no se queda en la conexión al devolverla al pool.

    Antes se fijaba una sola vez: tras el primer `commit` volvía a vacío, que la
    política vieja leía como "ver todo".
    """
    from app.database import get_db
    from app.utils.rls import set_rls_center

    gen = get_db(SimpleNamespace(state=SimpleNamespace()))
    db = next(gen)
    setting = text("SELECT current_setting('app.current_center_id', true)")
    try:
        # Una ruta pública ve todos los centros de forma explícita.
        assert db.execute(setting).scalar() == "*"
        set_rls_center(db, center_id)
        assert db.execute(setting).scalar() == center_id
        db.commit()
        assert db.execute(setting).scalar() == center_id, "se perdió tras el commit"
        connection = db.connection().connection.dbapi_connection
    finally:
        gen.close()

    with connection.cursor() as cursor:
        cursor.execute("SELECT current_setting('app.current_center_id', true)")
        assert cursor.fetchone()[0] in (None, ""), "el valor se filtró fuera de la transacción"


# ── La política de verdad, con un rol que no se salta RLS ───────────────────
#
# El CI se conecta como superusuario, que se salta RLS: sin cambiar de rol estas
# pruebas no probarían nada. Todo pasa dentro de una transacción que se revierte,
# incluido el rol de prueba, así que no deja rastro.

_PROBE_ROLE = "rls_probe"


@pytest.fixture
def rls_world():
    import uuid

    engine = create_engine(sqlalchemy_url(PG_URL))
    connection = engine.connect()
    transaction = connection.begin()
    ids = {k: uuid.uuid4() for k in ("a", "b", "campaign", "pt", "intake_a", "intake_b")}
    run = lambda sql, **params: connection.execute(text(sql), params)  # noqa: E731
    run(f"CREATE ROLE {_PROBE_ROLE} NOSUPERUSER NOBYPASSRLS")
    run(f"GRANT USAGE ON SCHEMA public TO {_PROBE_ROLE}")
    run(f"GRANT SELECT, INSERT, UPDATE ON boxes, intakes TO {_PROBE_ROLE}")
    run("INSERT INTO centers (id, name) VALUES (:a, 'Centro A'), (:b, 'Centro B')", a=ids["a"], b=ids["b"])
    run("INSERT INTO campaigns (id, name) VALUES (:c, 'Campaña RLS')", c=ids["campaign"])
    run("INSERT INTO product_types (id, category, display_name) VALUES (:p, 'WATER', 'Agua')", p=ids["pt"])
    run("INSERT INTO intakes (id, center_id, campaign_id) VALUES (:ia, :a, :c), (:ib, :b, :c)",
        ia=ids["intake_a"], ib=ids["intake_b"], a=ids["a"], b=ids["b"], c=ids["campaign"])
    for tag, center, intake in (("A", "a", "intake_a"), ("B", "b", "intake_b")):
        run("INSERT INTO boxes (id, code, center_id, intake_id, product_type_id, status, quantity, unit) "
            "VALUES (:id, :code, :center, :intake, :pt, 'SEALED', 1, 'u')",
            id=uuid.uuid4(), code=f"BX-RLS{tag}{uuid.uuid4().hex[:6]}", center=ids[center],
            intake=ids[intake], pt=ids["pt"])
    run(f"SET LOCAL ROLE {_PROBE_ROLE}")
    try:
        yield connection, ids
    finally:
        transaction.rollback()
        connection.close()
        engine.dispose()


def _visible_centers(connection, setting):
    if setting is not None:
        connection.execute(text("SELECT set_config('app.current_center_id', :c, true)"), {"c": setting})
    rows = connection.execute(text("SELECT DISTINCT center_id FROM boxes WHERE code LIKE 'BX-RLS%'"))
    return {r[0] for r in rows}


def test_the_policy_shows_everything_only_with_the_explicit_sentinel(rls_world):
    connection, ids = rls_world
    assert _visible_centers(connection, "*") == {ids["a"], ids["b"]}


def test_the_policy_shows_one_center_to_that_center(rls_world):
    connection, ids = rls_world
    assert _visible_centers(connection, str(ids["a"])) == {ids["a"]}


def test_the_policy_shows_nothing_without_a_center(rls_world):
    """El vacío ya no significa "ver todo": falla cerrado."""
    connection, _ = rls_world
    assert _visible_centers(connection, "") == set()


def test_a_center_cannot_insert_into_another(rls_world):
    """La inserción al propio centro pasa y la de otro centro la rechaza la
    política (42501), no cualquier otro error de la base."""
    import uuid

    from sqlalchemy.exc import DBAPIError

    connection, ids = rls_world
    connection.execute(text("SELECT set_config('app.current_center_id', :c, true)"), {"c": str(ids["a"])})
    insert = text(
        "INSERT INTO boxes (id, code, center_id, intake_id, product_type_id, status, quantity, unit) "
        "VALUES (:id, :code, :center, :intake, :pt, 'SEALED', 1, 'u')"
    )
    connection.execute(insert, {"id": uuid.uuid4(), "code": f"BX-RLSOK{uuid.uuid4().hex[:6]}",
                                "center": ids["a"], "intake": ids["intake_a"], "pt": ids["pt"]})

    savepoint = connection.begin_nested()
    with pytest.raises(DBAPIError) as raised:
        connection.execute(insert, {"id": uuid.uuid4(), "code": f"BX-RLSNO{uuid.uuid4().hex[:6]}",
                                    "center": ids["b"], "intake": ids["intake_b"], "pt": ids["pt"]})
    savepoint.rollback()
    assert raised.value.orig.sqlstate == "42501"


def test_every_tenant_table_carries_the_new_policy():
    """Las cuatro tablas tienen la política de la migración 060, con el `*`."""
    engine = create_engine(sqlalchemy_url(PG_URL))
    try:
        with engine.connect() as connection:
            rows = connection.execute(text(
                "SELECT tablename, qual FROM pg_policies WHERE policyname = 'tenant_isolation'"
            )).all()
    finally:
        engine.dispose()
    policies = {table: qual for table, qual in rows}
    for table in ("boxes", "intakes", "pallets", "shipments"):
        assert table in policies
        assert "'*'" in policies[table]


def test_national_admin_cannot_have_a_center():
    """Restricción de la migración 060: con centro, RLS la habría limitado a uno."""
    import uuid

    from sqlalchemy.exc import IntegrityError

    engine = create_engine(sqlalchemy_url(PG_URL))
    try:
        with engine.connect() as connection, connection.begin() as transaction:
            center = uuid.uuid4()
            connection.execute(text("INSERT INTO centers (id, name) VALUES (:c, 'Centro N')"), {"c": center})
            with pytest.raises(IntegrityError):
                connection.execute(
                    text("INSERT INTO users (id, email, username, role, center_role, center_id) "
                         "VALUES (:id, 'na@rls.test', 'na-rls', 'user', 'national_admin', :c)"),
                    {"id": uuid.uuid4(), "c": center},
                )
            transaction.rollback()
    finally:
        engine.dispose()


def test_rls_role_check_answers_against_postgres():
    """La revisión del arranque sabe responder contra un Postgres real."""
    from app.utils.rls_check import role_bypasses_rls

    engine = create_engine(sqlalchemy_url(PG_URL))
    try:
        assert role_bypasses_rls(engine) in (True, False)
    finally:
        engine.dispose()


# ── Tablas hijas (migración 062, Fase 36, tarea 8) ──────────────────────────
#
# Un mundo con tres centros: A tiene una caja, una tarima y un envío con todo lo
# que cuelga de ellos, y transfiere la caja a B. C no participa en nada.

_CHILD_TABLES = (
    "risk_reviews", "box_code_reservations", "transfers", "box_events", "pallet_events",
    "shipment_events", "shipment_receptions", "incidents", "reception_lines",
    "reception_pallet_weights", "transfer_items", "transfer_events",
)
_TRANSFER_TABLES = {"transfers", "transfer_items", "transfer_events"}


@pytest.fixture
def child_world():
    import uuid

    engine = create_engine(sqlalchemy_url(PG_URL))
    connection = engine.connect()
    transaction = connection.begin()
    ids = {k: uuid.uuid4() for k in ("a", "b", "c", "campaign", "pt", "intake", "box",
                                     "pallet", "shipment", "reception", "transfer")}
    rows: dict[str, uuid.UUID] = {}

    def run(sql, **params):
        connection.execute(text(sql), params)

    def add(table, sql, **params):
        rows[table] = uuid.uuid4()
        run(sql, id=rows[table], **params)

    run(f"CREATE ROLE {_PROBE_ROLE} NOSUPERUSER NOBYPASSRLS")
    run(f"GRANT USAGE ON SCHEMA public TO {_PROBE_ROLE}")
    tables = ", ".join(("boxes", "intakes", "pallets", "shipments") + _CHILD_TABLES)
    run(f"GRANT SELECT, INSERT, UPDATE, DELETE ON {tables} TO {_PROBE_ROLE}")
    run("INSERT INTO centers (id, name) VALUES (:a, 'A'), (:b, 'B'), (:c, 'C')",
        a=ids["a"], b=ids["b"], c=ids["c"])
    run("INSERT INTO campaigns (id, name) VALUES (:c, 'Campaña RLS hijas')", c=ids["campaign"])
    run("INSERT INTO product_types (id, category, display_name) VALUES (:p, 'WATER', 'Agua')", p=ids["pt"])
    run("INSERT INTO intakes (id, center_id, campaign_id) VALUES (:i, :a, :c)",
        i=ids["intake"], a=ids["a"], c=ids["campaign"])
    run("INSERT INTO boxes (id, code, center_id, intake_id, product_type_id, status, quantity, unit) "
        "VALUES (:id, :code, :a, :i, :p, 'SEALED', 1, 'u')",
        id=ids["box"], code=f"BX-RLSH{uuid.uuid4().hex[:6]}", a=ids["a"], i=ids["intake"], p=ids["pt"])
    run("INSERT INTO pallets (id, code, center_id) VALUES (:id, :code, :a)",
        id=ids["pallet"], code=f"PL-RLSH{uuid.uuid4().hex[:6]}", a=ids["a"])
    run("INSERT INTO shipments (id, center_id) VALUES (:id, :a)", id=ids["shipment"], a=ids["a"])
    run("INSERT INTO transfers (id, from_center_id, to_center_id, status) VALUES (:id, :a, :b, 'IN_TRANSIT')",
        id=ids["transfer"], a=ids["a"], b=ids["b"])
    rows["transfers"] = ids["transfer"]
    run("INSERT INTO shipment_receptions (id, shipment_id) VALUES (:id, :s)",
        id=ids["reception"], s=ids["shipment"])
    rows["shipment_receptions"] = ids["reception"]
    add("risk_reviews", "INSERT INTO risk_reviews (id, center_id, kind) VALUES (:id, :a, 'ATYPICAL_VOLUME')",
        a=ids["a"])
    add("box_code_reservations",
        "INSERT INTO box_code_reservations (id, code, center_id) VALUES (:id, :code, :a)",
        code=f"BX-RLSR{uuid.uuid4().hex[:6]}", a=ids["a"])
    add("box_events", "INSERT INTO box_events (id, box_id, to_status) VALUES (:id, :b, 'SEALED')", b=ids["box"])
    add("pallet_events", "INSERT INTO pallet_events (id, pallet_id, to_status) VALUES (:id, :p, 'OPEN')",
        p=ids["pallet"])
    add("shipment_events", "INSERT INTO shipment_events (id, shipment_id, to_status) VALUES (:id, :s, 'OPEN')",
        s=ids["shipment"])
    add("incidents", "INSERT INTO incidents (id, shipment_id, type, description) VALUES (:id, :s, 'OTHER', 'x')",
        s=ids["shipment"])
    add("reception_lines", "INSERT INTO reception_lines (id, reception_id, box_id) VALUES (:id, :r, :b)",
        r=ids["reception"], b=ids["box"])
    add("reception_pallet_weights",
        "INSERT INTO reception_pallet_weights (id, reception_id, pallet_id, gross_weight_kg) "
        "VALUES (:id, :r, :p, 10)", r=ids["reception"], p=ids["pallet"])
    add("transfer_items", "INSERT INTO transfer_items (id, transfer_id, box_id) VALUES (:id, :t, :b)",
        t=ids["transfer"], b=ids["box"])
    add("transfer_events", "INSERT INTO transfer_events (id, transfer_id, to_status) VALUES (:id, :t, 'IN_TRANSIT')",
        t=ids["transfer"])
    run(f"SET LOCAL ROLE {_PROBE_ROLE}")
    try:
        yield connection, ids, rows
    finally:
        transaction.rollback()
        connection.close()
        engine.dispose()


def _visible_tables(connection, rows, setting) -> set[str]:
    connection.execute(text("SELECT set_config('app.current_center_id', :c, true)"), {"c": setting})
    return {
        table for table, row_id in rows.items()
        if connection.execute(text(f"SELECT count(*) FROM {table} WHERE id = :id"), {"id": row_id}).scalar()
    }


def test_child_tables_show_everything_with_the_sentinel(child_world):
    connection, _, rows = child_world
    assert _visible_tables(connection, rows, "*") == set(_CHILD_TABLES)


def test_the_owning_center_sees_everything_that_hangs_from_its_rows(child_world):
    connection, ids, rows = child_world
    assert _visible_tables(connection, rows, str(ids["a"])) == set(_CHILD_TABLES)


def test_the_destination_sees_the_transfer_and_nothing_else(child_world):
    """El destino ve la transferencia, sus partidas y sus eventos; no ve la caja
    ni su historial hasta recibirla (recibir corre dentro de `all_centers`)."""
    connection, ids, rows = child_world
    assert _visible_tables(connection, rows, str(ids["b"])) == _TRANSFER_TABLES
    hidden_box = connection.execute(text("SELECT count(*) FROM boxes WHERE id = :b"), {"b": ids["box"]})
    assert hidden_box.scalar() == 0


def test_an_unrelated_center_and_an_empty_value_see_nothing(child_world):
    connection, ids, rows = child_world
    assert _visible_tables(connection, rows, str(ids["c"])) == set()
    assert _visible_tables(connection, rows, "") == set()


def test_a_center_cannot_write_under_another_centers_rows(child_world):
    """Un evento sobre la caja de otro centro y una transferencia en la que el
    centro no participa los rechaza la política (42501)."""
    import uuid

    from sqlalchemy.exc import DBAPIError

    connection, ids, _ = child_world
    connection.execute(text("SELECT set_config('app.current_center_id', :c, true)"), {"c": str(ids["c"])})
    attempts = (
        ("INSERT INTO box_events (id, box_id, to_status) VALUES (:id, :x, 'SEALED')", ids["box"]),
        ("INSERT INTO transfers (id, from_center_id, to_center_id) VALUES (:id, :x, :b)", ids["a"]),
    )
    for sql, target in attempts:
        savepoint = connection.begin_nested()
        with pytest.raises(DBAPIError) as raised:
            connection.execute(text(sql), {"id": uuid.uuid4(), "x": target, "b": ids["b"]})
        savepoint.rollback()
        assert raised.value.orig.sqlstate == "42501"


def test_every_child_table_carries_the_policy():
    engine = create_engine(sqlalchemy_url(PG_URL))
    try:
        with engine.connect() as connection:
            rows = connection.execute(text(
                "SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity, p.qual "
                "FROM pg_class c JOIN pg_policies p ON p.tablename = c.relname "
                "AND p.policyname = 'tenant_isolation' WHERE c.relname = ANY(:t)"
            ), {"t": list(_CHILD_TABLES)}).all()
    finally:
        engine.dispose()
    found = {name: (enabled, forced, qual) for name, enabled, forced, qual in rows}
    assert set(found) == set(_CHILD_TABLES)
    for enabled, forced, qual in found.values():
        assert enabled and forced and "'*'" in qual


def test_the_destination_cannot_put_a_box_in_a_second_active_transfer(child_world):
    """El destino pide una caja que ya va en otra transferencia activa del origen a
    un tercer centro. RLS le esconde esa transferencia, así que la revisión de
    transferencias activas corre dentro de `all_centers`: sin eso, la caja
    quedaría en dos transferencias y la segunda recepción la movería otra vez."""
    import uuid

    from fastapi import HTTPException
    from sqlalchemy.orm import Session

    from app.models.user import User
    from app.schemas.transfer import TransferCreate
    from app.services.transfer_service import TransferService
    from app.utils.rls import set_rls_center

    connection, ids, _ = child_world
    run = lambda sql, **params: connection.execute(text(sql), params)  # noqa: E731
    run("RESET ROLE")
    run(f"GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO {_PROBE_ROLE}")
    run("UPDATE transfers SET status = 'REJECTED' WHERE id = :t", t=ids["transfer"])
    other = uuid.uuid4()
    run("INSERT INTO transfers (id, from_center_id, to_center_id, status) VALUES (:id, :a, :c, 'REQUESTED')",
        id=other, a=ids["a"], c=ids["c"])
    run("INSERT INTO transfer_items (id, transfer_id, box_id) VALUES (:id, :t, :b)",
        id=uuid.uuid4(), t=other, b=ids["box"])
    coordinator = uuid.uuid4()
    run("INSERT INTO users (id, email, username, role, center_role, center_id) "
        "VALUES (:id, 'coord-b@rls.test', 'coord-b-rls', 'user', 'coordinator', :b)",
        id=coordinator, b=ids["b"])
    run(f"SET LOCAL ROLE {_PROBE_ROLE}")

    db = Session(bind=connection, join_transaction_mode="create_savepoint")
    try:
        set_rls_center(db, str(ids["b"]))
        user = db.get(User, coordinator)
        with pytest.raises(HTTPException) as raised:
            TransferService(db).create(
                TransferCreate(from_center_id=ids["a"], to_center_id=ids["b"], box_ids=[ids["box"]]), user
            )
        assert raised.value.detail["code"] == "BOX_IN_TRANSFER"
    finally:
        db.close()
