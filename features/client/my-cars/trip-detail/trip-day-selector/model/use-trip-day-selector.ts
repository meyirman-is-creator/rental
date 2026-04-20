"use client";

import { useCallback, useState } from "react";
import type { TripRouteDay } from "@/entities/client/my-car/trip-detail";

interface UseTripDaySelectorResult {
  selectedIndex: number;
  selectedDay: TripRouteDay | null;
  selectIndex: (index: number) => void;
  next: () => void;
  prev: () => void;
}

/**
 * Управляет выбранным днём маршрута. По умолчанию — 0 (первый день).
 * Возвращает индекс, «прижатый» к границам массива, так что при уменьшении
 * числа дней состояние автоматически остаётся валидным.
 */
export function useTripDaySelector(
  days: TripRouteDay[],
): UseTripDaySelectorResult {
  const [rawIndex, setRawIndex] = useState(0);

  const maxIndex = Math.max(0, days.length - 1);
  const selectedIndex = days.length === 0 ? 0 : Math.min(rawIndex, maxIndex);

  const selectIndex = useCallback(
    (index: number) => {
      if (index < 0 || index > maxIndex) return;
      setRawIndex(index);
    },
    [maxIndex],
  );

  const next = useCallback(() => {
    setRawIndex((i) => Math.min(i + 1, maxIndex));
  }, [maxIndex]);

  const prev = useCallback(() => {
    setRawIndex((i) => Math.max(0, i - 1));
  }, []);

  const selectedDay = days[selectedIndex] ?? null;

  return { selectedIndex, selectedDay, selectIndex, next, prev };
}
