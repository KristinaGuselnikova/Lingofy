/** Приводит слово или перевод к виду, удобному для сравнения. */
export function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}
