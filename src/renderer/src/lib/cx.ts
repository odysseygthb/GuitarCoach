/** Об'єднує назви класів, пропускаючи порожні значення. */
export function cx(...classNames: (string | false | undefined)[]): string {
  return classNames.filter(Boolean).join(' ')
}
