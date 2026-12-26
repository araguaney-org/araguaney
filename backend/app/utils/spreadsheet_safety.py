"""Que lo que escribe una persona nunca se ejecute al abrir una hoja de cálculo.

Lotes, unidades, notas, referencias y nombres llegan de la captura en el centro,
de un formulario o del OCR de una etiqueta. Si uno empieza con `=`, Excel lo
trata como fórmula: `=HYPERLINK(...)` en un manifiesto que abre la agencia
aduanal es un enlace de phishing, y otras fórmulas pueden filtrar datos de la
hoja. Las hojas de Araguaney no usan fórmulas (los totales se calculan antes de
escribir), así que toda celda con fórmula es texto que hay que neutralizar.

- **XLSX:** openpyxl marca como fórmula todo texto que empieza con `=`. Se
  vuelve a marcar como texto: se ve igual y no se ejecuta.
- **CSV:** no hay tipos, y Excel interpreta al abrir lo que empieza con
  `= + - @`, tabulador o retorno. Se antepone `'`, como recomienda OWASP.
"""

from openpyxl.workbook.workbook import Workbook

_CSV_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def neutralize_formulas(workbook: Workbook) -> None:
    """Convierte en texto toda celda que openpyxl haya tomado por fórmula."""
    for worksheet in workbook.worksheets:
        for row in worksheet.iter_rows():
            for cell in row:
                if cell.data_type == "f":
                    cell.data_type = "s"


def safe_csv_value(value: object) -> object:
    if isinstance(value, str) and value.startswith(_CSV_FORMULA_PREFIXES):
        return "'" + value
    return value


def safe_csv_row(row: dict) -> dict:
    return {key: safe_csv_value(value) for key, value in row.items()}
