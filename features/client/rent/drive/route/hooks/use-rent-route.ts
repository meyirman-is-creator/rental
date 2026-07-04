"use client";

import { getRentRoute, type RentRoute } from "@/entities/client/rent/drive";
import { usePollingResource } from "@/shared/lib/polling";

interface Options {
  enabled?: boolean;
  intervalMs?: number;
}

// Поллинг путевого листа Drive (15с по умолчанию). Общая механика — в
// `usePollingResource`. Backoff до 60с (маршрут менее критичен, чем
// телеметрия). `refresh()` теперь доступен — раньше не был реализован.
export function useRentRoute(
  rentalId: string,
  { enabled = true, intervalMs = 15_000 }: Options = {},
) {
  return usePollingResource<RentRoute>({
    key: rentalId,
    fetcher: getRentRoute,
    enabled,
    intervalMs,
    maxBackoffMs: 60_000,
    errorTag: "route",
  });
}
