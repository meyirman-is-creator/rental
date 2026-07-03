"use client";

import { useCallback, useState } from "react";
import {
  setCarSubscription as setCarSubscriptionApi,
  setCarSubscriptionState,
} from "@/entities/client/vehicle";
import { useAppDispatch } from "@/shared/lib/hooks";

type ToggleResult = "ok" | "unauthenticated" | "error";

interface UseCarSubscriptionToggleResult {
  toggle: (currentValue: boolean) => Promise<ToggleResult>;
  pending: boolean;
  /** Локальная ошибка последнего вызова — сбрасывается при успехе. */
  error: string | null;
}

/**
 * Оптимистичный тумблер подписки на конкретную машину.
 * До ответа сервера обновляет `is_subscribed` в Redux; на ошибку — откатывает.
 * Требует access-токен (эндпоинт защищённый) — если юзер неавторизован,
 * возвращает "unauthenticated" без похода на бэк.
 */
export function useCarSubscriptionToggle(
  carId: string,
): UseCarSubscriptionToggleResult {
  const dispatch = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = useCallback(
    async (currentValue: boolean): Promise<ToggleResult> => {
      const nextValue = !currentValue;
      setError(null);
      setPending(true);
      // Оптимистично обновляем стор.
      dispatch(
        setCarSubscriptionState({ id: carId, is_subscribed: nextValue }),
      );
      try {
        const res = await setCarSubscriptionApi(carId, nextValue);
        // Синхронизируем с сервером (на случай если бэк по каким-то причинам
        // вернул иное состояние — например, если строка была удалена).
        dispatch(
          setCarSubscriptionState({
            id: carId,
            is_subscribed: res.is_subscribed,
          }),
        );
        return "ok";
      } catch (e) {
        // Откат оптимистики.
        dispatch(
          setCarSubscriptionState({ id: carId, is_subscribed: currentValue }),
        );
        const message = e instanceof Error ? e.message : "";
        setError(message || "subscription_failed");
        // Косвенный признак «нет токена» — authFetch кидает после неудачного refresh.
        if (/401|403|unauthor/i.test(message)) return "unauthenticated";
        return "error";
      } finally {
        setPending(false);
      }
    },
    [dispatch, carId],
  );

  return { toggle, pending, error };
}
