/**
 * Тенге без копеек, без разрядных пробелов, с плотным символом (`123₸`).
 * Формат совпадает с расчётами бэка (`Decimal → int → str`).
 */
export function formatTenge(value: number): string {
  const safe = Math.max(0, Math.round(value));
  return `${safe}₸`;
}

/** Только число без символа — для отдельного места вёрстки типа `«N ₸»`. */
export function formatTengeAmount(value: number): string {
  return String(Math.max(0, Math.round(value)));
}
