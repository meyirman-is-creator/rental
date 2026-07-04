/**
 * Сколько тарифицированных минут накопилось за `totalSeconds`.
 * Округление вверх — как только пошла новая минута, она уже платная.
 * Общий инвариант с бэком (rental.compute_overtime).
 */
export function minutesAccrued(totalSeconds: number): number {
  return Math.ceil(Math.max(0, totalSeconds) / 60);
}
