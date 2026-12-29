"""El plegado de nombres para buscar en el mapa de centros (Fase 38), sobre SQLite.

La misma prueba corre contra Postgres en `tests/test_postgres_driver.py`: el
plegado vive en SQL justo para que las dos den lo mismo.
"""

from sqlalchemy import create_engine, literal, select

from app.utils.sql_fold import MIN_QUERY, contains_pattern, folded, matches


def _scalar(expr):
    engine = create_engine("sqlite://")
    try:
        with engine.connect() as conn:
            return conn.execute(select(expr)).scalar()
    finally:
        engine.dispose()


def test_folds_accents_and_case_including_uppercase_accents():
    # `lower` de SQLite solo baja ASCII: sin el reemplazo previo, «Á» quedaría.
    assert _scalar(folded(literal("Diego CÁRDENAS Ñúñez"))) == "diego cardenas nunez"
    assert _scalar(folded(literal("JOÃO Conceição"))) == "joao conceicao"


def test_matches_regardless_of_accents_on_either_side():
    assert _scalar(matches(literal("Diego CÁRDENAS"), contains_pattern("cardenas")))
    assert _scalar(matches(literal("Diego Cardenas"), contains_pattern("Cárdenas")))


def test_wildcards_in_the_query_are_literal():
    assert not _scalar(matches(literal("50% de algo"), contains_pattern("%%")))
    assert _scalar(matches(literal("100%% real"), contains_pattern("%%")))
    assert not _scalar(matches(literal("anaxluisa"), contains_pattern("a_l")))


def test_a_query_too_short_is_not_a_search():
    assert contains_pattern("a") is None
    assert contains_pattern("  ") is None
    assert contains_pattern("ab") is not None
    assert MIN_QUERY == 2
