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


# ── Donantes y donaciones (migración 063) ────────────────────────────────────

_DONATION_TABLES = ("donations", "donation_items", "donation_photos", "donation_events", "donors")


@pytest.fixture
def donation_world():
    """Una donación de autoservicio que eligió el centro A, otra que eligió A pero
    nadie confirmó, un donante capturado por A y otro capturado por B. C no tiene
    relación con nada."""
    import uuid

    engine = create_engine(sqlalchemy_url(PG_URL))
    connection = engine.connect()
    transaction = connection.begin()
    ids = {k: uuid.uuid4() for k in ("a", "b", "c", "self_donor", "a_donor", "b_donor",
                                     "pending_donor", "donation", "pending")}
    ids["code"] = f"DN-RLS{uuid.uuid4().hex[:6].upper()}"
    rows: dict[str, uuid.UUID] = {}

    def run(sql, **params):
        connection.execute(text(sql), params)

    def add(table, sql, **params):
        rows[table] = uuid.uuid4()
        run(sql, id=rows[table], **params)

    run(f"CREATE ROLE {_PROBE_ROLE} NOSUPERUSER NOBYPASSRLS")
    run(f"GRANT USAGE ON SCHEMA public TO {_PROBE_ROLE}")
    # Todas las tablas: la política es lo que se prueba, no los permisos.
    run(f"GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO {_PROBE_ROLE}")
    run("INSERT INTO centers (id, name) VALUES (:a, 'A'), (:b, 'B'), (:c, 'C')",
        a=ids["a"], b=ids["b"], c=ids["c"])
    run("INSERT INTO donors (id, source, center_id, first_name, last_name, email) "
        "VALUES (:s, 'self', NULL, 'Ana', 'Auto', 'ana@rls.test'), "
        "(:da, 'center', :a, 'Beto', 'Mostrador', NULL), "
        "(:db, 'center', :b, 'Carla', 'Mostrador', NULL), "
        "(:dp, 'self', NULL, 'Dora', 'Pendiente', 'dora@rls.test')",
        s=ids["self_donor"], da=ids["a_donor"], db=ids["b_donor"], dp=ids["pending_donor"],
        a=ids["a"], b=ids["b"])
    run("INSERT INTO donations (id, code, donor_id, intended_center_id, status) "
        "VALUES (:id, :code, :d, :a, 'PENDING_EMAIL')",
        id=ids["pending"], code=f"DN-RLP{uuid.uuid4().hex[:6].upper()}", d=ids["pending_donor"], a=ids["a"])
    run("INSERT INTO donations (id, code, donor_id, intended_center_id, status) "
        "VALUES (:id, :code, :s, :a, 'REGISTERED')",
        id=ids["donation"], code=ids["code"], s=ids["self_donor"], a=ids["a"])
    rows["donations"] = ids["donation"]
    add("donation_items", "INSERT INTO donation_items (id, donation_id, free_text, quantity, unit) "
        "VALUES (:id, :d, 'Agua', 3, 'garrafón')", d=ids["donation"])
    add("donation_photos", "INSERT INTO donation_photos (id, donation_id, storage_key, content_type, size_bytes) "
        "VALUES (:id, :d, 'k', 'image/jpeg', 1)", d=ids["donation"])
    add("donation_events", "INSERT INTO donation_events (id, donation_id, to_status) VALUES (:id, :d, 'REGISTERED')",
        d=ids["donation"])
    rows["donors"] = ids["self_donor"]
    run(f"SET LOCAL ROLE {_PROBE_ROLE}")
    try:
        yield connection, ids, rows
    finally:
        transaction.rollback()
        connection.close()
        engine.dispose()


def _visible_donors(connection, ids, setting) -> set[str]:
    connection.execute(text("SELECT set_config('app.current_center_id', :c, true)"), {"c": setting})
    names = {ids["self_donor"]: "self", ids["a_donor"]: "a", ids["b_donor"]: "b",
             ids["pending_donor"]: "pending"}
    found = connection.execute(text("SELECT id FROM donors WHERE id = ANY(:ids)"), {"ids": list(names)})
    return {names[r[0]] for r in found}


def test_donation_tables_show_everything_with_the_sentinel(donation_world):
    connection, ids, rows = donation_world
    assert _visible_tables(connection, rows, "*") == set(_DONATION_TABLES)
    assert _visible_donors(connection, ids, "*") == {"self", "a", "b", "pending"}


def test_the_chosen_center_sees_the_donation_and_who_announced_it(donation_world):
    """El centro elegido ve la donación, lo que cuelga de ella y a quien la
    anunció, que no tiene centro. De los capturados, solo los suyos. Una donación
    que nadie confirmó no la ve, ni a quien la anunció."""
    connection, ids, rows = donation_world
    assert _visible_tables(connection, rows, str(ids["a"])) == set(_DONATION_TABLES)
    assert _visible_donors(connection, ids, str(ids["a"])) == {"self", "a"}
    pending = connection.execute(text("SELECT count(*) FROM donations WHERE id = :p"), {"p": ids["pending"]})
    assert pending.scalar() == 0


def test_another_center_sees_only_the_donors_it_captured(donation_world):
    connection, ids, rows = donation_world
    assert _visible_tables(connection, rows, str(ids["b"])) == set()
    assert _visible_donors(connection, ids, str(ids["b"])) == {"b"}


def test_an_unrelated_center_and_an_empty_value_see_no_donation_or_donor(donation_world):
    connection, ids, rows = donation_world
    for setting in (str(ids["c"]), ""):
        assert _visible_tables(connection, rows, setting) == set()
        assert _visible_donors(connection, ids, setting) == set()


def test_a_center_cannot_write_into_another_centers_donations_or_donors(donation_world):
    import uuid

    from sqlalchemy.exc import DBAPIError

    connection, ids, _ = donation_world
    connection.execute(text("SELECT set_config('app.current_center_id', :c, true)"), {"c": str(ids["c"])})
    attempts = (
        ("INSERT INTO donation_items (id, donation_id, free_text, quantity, unit) "
         "VALUES (:id, :x, 'x', 1, 'u')", ids["donation"]),
        ("INSERT INTO donors (id, source, center_id, first_name, last_name) "
         "VALUES (:id, 'center', :x, 'X', 'Y')", ids["a"]),
    )
    for sql, target in attempts:
        savepoint = connection.begin_nested()
        with pytest.raises(DBAPIError) as raised:
            connection.execute(text(sql), {"id": uuid.uuid4(), "x": target})
        savepoint.rollback()
        assert raised.value.orig.sqlstate == "42501"


def test_a_center_writes_its_own_donors(donation_world):
    """Lo que la captura en ventanilla hace: alta de un donante propio y su
    actualización."""
    import uuid

    connection, ids, _ = donation_world
    connection.execute(text("SELECT set_config('app.current_center_id', :c, true)"), {"c": str(ids["a"])})
    new = uuid.uuid4()
    connection.execute(text(
        "INSERT INTO donors (id, source, center_id, first_name, last_name) VALUES (:id, 'center', :a, 'E', 'F')"
    ), {"id": new, "a": ids["a"]})
    updated = connection.execute(text("UPDATE donors SET phone = '1' WHERE id IN (:n, :o)"),
                                 {"n": new, "o": ids["b_donor"]})
    assert updated.rowcount == 1  # el propio sí; el de B ni lo encuentra


def test_every_donation_table_carries_the_policy():
    engine = create_engine(sqlalchemy_url(PG_URL))
    try:
        with engine.connect() as connection:
            rows = connection.execute(text(
                "SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity, p.qual "
                "FROM pg_class c JOIN pg_policies p ON p.tablename = c.relname "
                "AND p.policyname = 'tenant_isolation' WHERE c.relname = ANY(:t)"
            ), {"t": list(_DONATION_TABLES)}).all()
    finally:
        engine.dispose()
    found = {name: (enabled, forced, qual) for name, enabled, forced, qual in rows}
    assert set(found) == set(_DONATION_TABLES)
    for enabled, forced, qual in found.values():
        assert enabled and forced and "'*'" in qual


def test_any_center_can_open_and_receive_a_donation_by_its_code(donation_world):
    """El código es lo que abre la donación, no el centro que la persona eligió.

    C no tiene relación con la donación y RLS se la esconde. Abrirla y recibirla
    por su código cruzan centros de forma declarada; al recibirla queda como
    suya, así que después la ve sin ayuda, con todo y a quien la anunció. Un
    código inexistente responde 404 igual.
    """
    from unittest.mock import patch

    from fastapi import HTTPException
    from sqlalchemy.orm import Session

    from app.models.donation import Donation
    from app.models.donor import Donor
    from app.services.donation_service import DonationService
    from app.utils.rls import set_rls_center

    connection, ids, _ = donation_world
    db = Session(bind=connection, join_transaction_mode="create_savepoint")
    try:
        set_rls_center(db, str(ids["c"]))
        assert db.get(Donation, ids["donation"]) is None

        opened = DonationService(db).find_for_center(ids["code"])
        assert opened.id == ids["donation"]
        assert [i.free_text for i in opened.items] == ["Agua"]
        with pytest.raises(HTTPException):
            DonationService(db).find_for_center("DN-NOEXISTE")

        sent = []
        with patch("app.services.donation_service.enqueue", lambda _bt, task, *args: sent.append(task)):
            returned = DonationService(db).receive(
                ids["code"], {}, [], center_id=ids["c"], user_id=None, background_tasks=object()
            )
        # Lo que la ruta serializa, ya fuera de `all_centers`.
        assert returned.status == "RECEIVED" and returned.donor_name == "Ana Auto"
        assert [i.reception_status for i in returned.items] == ["RECEIVED"]
        assert sent == ["send_donation_received_email_task"]

        db.expunge_all()
        set_rls_center(db, str(ids["c"]))
        setting = db.execute(text("SELECT current_setting('app.current_center_id', true)")).scalar()
        assert setting == str(ids["c"])
        received = db.get(Donation, ids["donation"])
        assert received is not None and received.status == "RECEIVED"
        assert received.received_center_id == ids["c"]
        assert db.get(Donor, ids["self_donor"]) is not None
    finally:
        db.close()


def test_the_shipping_center_tells_donors_whose_boxes_arrived_by_transfer(donation_world):
    """B despacha una caja que A recibió como donación y le transfirió. RLS le
    esconde a B la donación; el aviso la lee dentro de `all_centers`, así que el
    donante se entera. Sin ese bloque la búsqueda no encuentra nada."""
    import uuid
    from unittest.mock import patch

    from sqlalchemy.orm import Session

    from app.repositories.donation_repository import DonationRepository
    from app.services.shipment_service import ShipmentService
    from app.utils.rls import set_rls_center

    connection, ids, _ = donation_world
    run = lambda sql, **params: connection.execute(text(sql), params)  # noqa: E731
    run("RESET ROLE")
    campaign, pt, intake, box, pallet, shipment = (uuid.uuid4() for _ in range(6))
    run("INSERT INTO campaigns (id, name) VALUES (:c, 'Campaña RLS donaciones')", c=campaign)
    run("INSERT INTO product_types (id, category, display_name) VALUES (:p, 'WATER', 'Agua')", p=pt)
    run("INSERT INTO intakes (id, center_id, campaign_id) VALUES (:i, :a, :c)", i=intake, a=ids["a"], c=campaign)
    run("UPDATE donations SET status = 'RECEIVED', received_center_id = :a, intake_id = :i WHERE id = :d",
        a=ids["a"], i=intake, d=ids["donation"])
    run("INSERT INTO shipments (id, center_id) VALUES (:s, :b)", s=shipment, b=ids["b"])
    run("INSERT INTO pallets (id, code, center_id, shipment_id) VALUES (:p, :code, :b, :s)",
        p=pallet, code=f"PL-RLSD{uuid.uuid4().hex[:6]}", b=ids["b"], s=shipment)
    run("INSERT INTO boxes (id, code, center_id, intake_id, pallet_id, product_type_id, status, quantity, unit) "
        "VALUES (:id, :code, :b, :i, :p, :pt, 'SHIPPED', 1, 'u')",
        id=box, code=f"BX-RLSD{uuid.uuid4().hex[:6]}", b=ids["b"], i=intake, p=pallet, pt=pt)
    run(f"SET LOCAL ROLE {_PROBE_ROLE}")

    db = Session(bind=connection, join_transaction_mode="create_savepoint")
    try:
        set_rls_center(db, str(ids["b"]))
        assert DonationRepository(db).find_donations_for_shipment(shipment) == []

        sent = []
        with patch("app.services.shipment_service.enqueue",
                   lambda _bt, task, email, *args: sent.append((task, email))):
            ShipmentService(db)._notify_donors(shipment, "ENV-1", background_tasks=object())
        assert sent == [("send_donation_shipped_email_task", "ana@rls.test")]
    finally:
        db.close()


def test_name_search_folds_and_escapes_the_same_on_postgres():
    """El buscador del mapa de centros (Fase 38) pliega acentos con `replace`
    anidados y escapa los comodines de `LIKE`. Debe dar lo mismo que en SQLite
    (`tests/test_sql_fold.py`)."""
    from sqlalchemy import literal, select

    from app.utils.sql_fold import contains_pattern, folded, matches

    engine = create_engine(sqlalchemy_url(PG_URL))
    try:
        with engine.connect() as conn:
            assert conn.execute(select(folded(literal("Diego CÁRDENAS Ñúñez")))).scalar() == "diego cardenas nunez"
            assert conn.execute(select(matches(literal("Diego CÁRDENAS"), contains_pattern("cardenas")))).scalar()
            assert not conn.execute(select(matches(literal("50% de algo"), contains_pattern("%%")))).scalar()
            assert not conn.execute(select(matches(literal("ana_luisa"), contains_pattern("a\\l")))).scalar()
    finally:
        engine.dispose()
