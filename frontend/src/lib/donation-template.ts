import type { SiteLocale } from "@/lib/routes"

// Plantilla gratuita para controlar donaciones en Excel o Google Sheets.
//
// Existe para quien todavía no puede usar un sistema: es la búsqueda
// "control de donaciones en excel" / "donation tracking spreadsheet template".
// Las columnas siguen el estándar de Araguaney (una fila por caja homogénea:
// un producto, un lote, una caducidad), así que quien empieza con la hoja ya
// registra lo que después exige el manifiesto.
//
// CSV y no .xlsx: abre igual en Excel, Google Sheets y LibreOffice, y no suma
// una dependencia. El BOM hace que Excel lo lea como UTF-8 y respete acentos.

interface Column {
  es: string
  en: string
  pt: string
  exampleEs: string
  exampleEn: string
  examplePt: string
}

export const TEMPLATE_COLUMNS: readonly Column[] = [
  { es: "Caja", en: "Box", pt: "Caixa", exampleEs: "1", exampleEn: "1", examplePt: "1" },
  { es: "Categoría", en: "Category", pt: "Categoria", exampleEs: "Medicamentos", exampleEn: "Medicine", examplePt: "Medicamentos" },
  { es: "Producto", en: "Product", pt: "Produto", exampleEs: "Paracetamol tabletas", exampleEn: "Paracetamol tablets", examplePt: "Paracetamol comprimidos" },
  { es: "Nombre genérico (INN)", en: "Generic name (INN)", pt: "Nome genérico (DCI)", exampleEs: "Paracetamol", exampleEn: "Paracetamol", examplePt: "Paracetamol" },
  { es: "Concentración", en: "Strength", pt: "Concentração", exampleEs: "500 mg", exampleEn: "500 mg", examplePt: "500 mg" },
  { es: "Forma", en: "Form", pt: "Forma", exampleEs: "Tableta", exampleEn: "Tablet", examplePt: "Comprimido" },
  { es: "Lote", en: "Batch", pt: "Lote", exampleEs: "L2407A", exampleEn: "L2407A", examplePt: "L2407A" },
  { es: "Caducidad (AAAA-MM-DD)", en: "Expiry (YYYY-MM-DD)", pt: "Validade (AAAA-MM-DD)", exampleEs: "2028-06-30", exampleEn: "2028-06-30", examplePt: "2028-06-30" },
  { es: "Cantidad", en: "Quantity", pt: "Quantidade", exampleEs: "200", exampleEn: "200", examplePt: "200" },
  { es: "Unidad", en: "Unit", pt: "Unidade", exampleEs: "caja de 20", exampleEn: "box of 20", examplePt: "caixa com 20" },
  { es: "Peso de la caja (kg)", en: "Box weight (kg)", pt: "Peso da caixa (kg)", exampleEs: "4.2", exampleEn: "4.2", examplePt: "4.2" },
  { es: "Notas", en: "Notes", pt: "Observações", exampleEs: "", exampleEn: "", examplePt: "" },
]

export const TEMPLATE_FILENAME: Record<SiteLocale, string> = {
  es: "plantilla-control-de-donaciones.csv",
  en: "donation-tracking-template.csv",
  pt: "planilha-controle-de-doacoes.csv",
}

const BOM = "﻿"

export function donationTemplateCsv(locale: SiteLocale): string {
  const header = TEMPLATE_COLUMNS.map((c) => c[locale])
  const exampleKey = ({ es: "exampleEs", en: "exampleEn", pt: "examplePt" } as const)[locale]
  const example = TEMPLATE_COLUMNS.map((c) => c[exampleKey])
  return `${BOM}${header.join(",")}\r\n${example.join(",")}\r\n`
}
