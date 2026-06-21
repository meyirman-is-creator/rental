"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getInspectionRoute,
  type InspectionRoute,
} from "@/entities/mechanic/inspection/control";

interface Options {
  enabled: boolean;
  /** Polling-интервал в мс. По умолчанию 15 000 (см. план v3, пункт 4). */
  intervalMs?: number;
}

const BASE_INTERVAL_MS = 15000;
const MAX_BACKOFF_MS = 60000;

// Хук маршрута активного осмотра. Дёргает /{id}/route, держит последний
// snapshot, перерисовывает каждые `intervalMs`. По смыслу зеркалит
// useTelemetryWarning (visibility-pause, AbortController, backoff),
// но трек обновляется реже — поэтому отдельный модуль, чтобы не
// ходить чаще, чем нужно.
export function useInspectionRoute(rentalId: string, options: Options) {
  const enabled = options.enabled;
  const intervalMs = options.intervalMs ?? BASE_INTERVAL_MS;

  const [data, setData] = useState<InspectionRoute | null>(null);
  const [pending, setPending] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backoffRef = useRef<number>(intervalMs);
  const aliveRef = useRef(true);

  const fetchOnce = useCallback(async (): Promise<void> => {
    if (!rentalId) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setPending(true);
    try {
      const route = await getInspectionRoute(rentalId);
      if (!aliveRef.current || ac.signal.aborted) return;
      setData(route);
      backoffRef.current = intervalMs;
    } catch {
      if (!aliveRef.current || ac.signal.aborted) return;
      backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF_MS);
    } finally {
      if (aliveRef.current) setPending(false);
    }
  }, [rentalId, intervalMs]);

  useEffect(() => {
    aliveRef.current = true;
    if (!enabled || !rentalId) return;

    let stopped = false;
    const clearTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const scheduleNext = () => {
      clearTimer();
      if (stopped) return;
      timerRef.current = setTimeout(async () => {
        if (document.visibilityState !== "visible") {
          scheduleNext();
          return;
        }
        await fetchOnce();
        scheduleNext();
      }, backoffRef.current);
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void fetchOnce();
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    void fetchOnce();
    scheduleNext();

    return () => {
      stopped = true;
      aliveRef.current = false;
      clearTimer();
      abortRef.current?.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled, rentalId, fetchOnce]);

  const refresh = useCallback(async () => {
    if (!rentalId) return;
    await fetchOnce();
  }, [rentalId, fetchOnce]);

  return { data, pending, refresh };
}
