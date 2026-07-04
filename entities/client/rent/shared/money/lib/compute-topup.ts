import { TOPUP_BUFFER_MINUTES } from "./money-const";

/**
 * Предлагаемая сумма пополнения: покрыть текущий долг + добавить
 * `TOPUP_BUFFER_MINUTES` минут запаса по текущему тарифу, чтобы юзер
 * не ушёл в минус сразу после возврата.
 *
 * @param deficit — величина долга/недостачи (положительное число).
 * @param ratePerMinute — текущий тариф минуты.
 */
export function computeTopup(deficit: number, ratePerMinute: number): number {
  const safeDeficit = Math.max(0, deficit);
  const buffer = TOPUP_BUFFER_MINUTES * Math.max(0, ratePerMinute);
  return safeDeficit + buffer;
}
