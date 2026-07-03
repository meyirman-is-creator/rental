import { getRestApiOrigin } from "@/shared/network";
import { authPostJson } from "@/entities/auth/session";

export interface CarSubscriptionResponse {
  car_id: string;
  is_subscribed: boolean;
}

/**
 * Подписка/отписка на уведомление «машина освободилась» (SCRUM-364).
 *
 * Один эндпоинт для обоих действий, флаг `subscribed`:
 *   - `true`  — подписаться (постоянно, до отписки);
 *   - `false` — отписаться.
 * Идемпотентно на бэке — повторный вызов дублей не создаёт.
 *
 * 404 `car_not_found` — кривой carId или машина удалена.
 * 401/403 — токен протух; `authFetch` внутри `authPostJson` уже пытается refresh.
 */
export async function setCarSubscription(
  carId: string,
  subscribed: boolean,
): Promise<CarSubscriptionResponse> {
  const url = `${getRestApiOrigin()}/api/v2/app-showcase/cars/${encodeURIComponent(carId)}/subscription`;
  return authPostJson<CarSubscriptionResponse>(url, { subscribed });
}
