/**
 * Тенге без копеек, без разрядных пробелов, с плотным символом (`123₸`).
 * Формат совпадает с расчётами бэка (`Decimal → int → str`).
 *
 * Отрицательные значения клэмпаются до 0 — это дефолт для мест типа
 * «не хватает», «к оплате», «списание», где отрицательный вход означает
 * ошибку и лучше показать 0, чем «-500₸».
 * Для полей, где отрицательный знак смысловой (кошелёк ушёл в минус после
 * списаний свыше остатка), используйте `formatTengeSigned`.
 */
export function formatTenge(value: number): string {
  const safe = Math.max(0, Math.round(value));
  return `${safe}₸`;
}

/** Только число без символа — для отдельного места вёрстки типа `«N ₸»`. */
export function formatTengeAmount(value: number): string {
  return String(Math.max(0, Math.round(value)));
}

/**
 * Тенге со знаком: отрицательные значения остаются как `-N`. Использовать
 * для полей, где минус несёт смысл (кошелёк в долг, отрицательный баланс).
 * Пример: `formatTengeSigned(-843947) === "-843947"`.
 */
export function formatTengeSigned(value: number): string {
  return String(Math.round(value));
}
