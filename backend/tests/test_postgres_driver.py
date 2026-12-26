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
