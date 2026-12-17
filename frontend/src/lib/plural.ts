/* Singular o plural según la cantidad.
 *
 * Para es/en/pt basta con distinguir "uno" de "todo lo demás": cero va en
 * plural ("0 cajas"), que es como se lee en las tres lenguas en una página de
 * inventario. Sin esto se escribía "1 cajas". */

export interface PluralForms {
  one: string
  other: string
}

export function pluralWord(count: number, forms: PluralForms): string {
  return count === 1 ? forms.one : forms.other
}

/** "1 caja", "1,500 cajas". */
export function countLabel(count: number, forms: PluralForms, locale?: string): string {
  return `${count.toLocaleString(locale)} ${pluralWord(count, forms)}`
}
