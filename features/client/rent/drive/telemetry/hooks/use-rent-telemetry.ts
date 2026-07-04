"use client";

import { getRentTelemetry, type RentTelemetry } from "@/entities/client/rent/drive";
import { usePollingResource } from "@/shared/lib/polling";

interface Options {
  enabled?: boolean;
  /** Базовый интервал поллинга, мс. */
  intervalMs?: number;
}

// Поллинг телеметрии Drive. Механика (visibility-aware, AbortController,
// exp backoff до 30с, refresh) — в `usePollingResource`.
export function useRentTelemetry(
  rentalId: string,
  { enabled = true, intervalMs = 12_000 }: Options = {},
) {
  return usePollingResource<RentTelemetry>({
    key: rentalId,
    fetcher: getRentTelemetry,
    enabled,
    intervalMs,
    maxBackoffMs: 30_000,
    errorTag: "telemetry",
  });
}
