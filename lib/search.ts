/** Lowercase without accents, so "america" finds América and "atletico" finds Atlético. */
export function searchable(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
