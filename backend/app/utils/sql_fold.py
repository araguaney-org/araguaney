"""Buscar nombres de personas sin que importen acentos ni mayúsculas, en SQL.

El catálogo resuelve esto guardando una columna ya normalizada
(`product_aliases.normalized`). Con los nombres de las cuentas no conviene:
hay muchos caminos que cambian `full_name`, y cada uno tendría que acordarse de
recalcularla. Aquí se pliega en la consulta con `replace` anidados, que existen
igual en Postgres y en SQLite. `unaccent` es una extensión de Postgres que
SQLite no tiene, y `lower` en SQLite solo baja ASCII: por eso se reemplazan
también las mayúsculas acentuadas antes de bajar. Así la prueba mide la misma
consulta que corre en producción.
"""

from sqlalchemy import func
from sqlalchemy.sql.elements import ColumnElement

from app.utils.text_matching import normalize

# Las letras con marca del español y del portugués, en mayúscula y minúscula.
# Es el alcance a propósito: un nombre con «š» o «ł» se encuentra escribiéndolo
# tal cual, no sin la marca. Si la red llega a otros idiomas, se amplía aquí.
_FOLD: tuple[tuple[str, str], ...] = tuple(
    (accented, plain)
    for plain, variants in (
        ("a", "áàâãäÁÀÂÃÄ"),
        ("e", "éèêëÉÈÊË"),
        ("i", "íìîïÍÌÎÏ"),
        ("o", "óòôõöÓÒÔÕÖ"),
        ("u", "úùûüÚÙÛÜ"),
        ("c", "çÇ"),
        ("n", "ñÑ"),
    )
    for accented in variants
)

# Más corta que esto, una búsqueda encuentra a media red y no ayuda.
MIN_QUERY = 2
MAX_QUERY = 100


def folded(column: ColumnElement) -> ColumnElement:
    """La columna sin acentos y en minúsculas, igual en Postgres y en SQLite."""
    expr = column
    for accented, plain in _FOLD:
        expr = func.replace(expr, accented, plain)
    return func.lower(expr)


def contains_pattern(query: str) -> str | None:
    """Patrón `LIKE` para «contiene», con los comodines escapados; `None` si la
    búsqueda es demasiado corta para servir."""
    term = normalize(query).strip()[:MAX_QUERY]
    if len(term) < MIN_QUERY:
        return None
    escaped = term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def matches(column: ColumnElement, pattern: str) -> ColumnElement:
    return folded(column).like(pattern, escape="\\")
