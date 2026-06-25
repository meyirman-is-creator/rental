"use client";

import { useEffect, useRef, useState } from "react";
import { getRentRoute, type RentRoute } from "@/entities/client/rent/drive";

interface Options {
  enabled?: boolean;
  intervalMs?: number;
}

interface State {
  data: RentRoute | null;
  pending: boolean;
  error: string | null;
}

const MAX_BACKOFF_MS = 60_000;

// Поллинг путевого листа Drive (15с по умолчанию). Та же механика, что
// useRentTelemetry: visibility-aware, AbortController, backoff. Отличие
// только в интервале и таймауте бэкоффа.
export function useRentRoute(
  rentalId: string,
  { enabled = true, intervalMs = 15_000 }: Options = {},
) {
  const [state, setState] = useState<State>({
    data: null,
    pending: false,
    error: null,
  });
  const backoffRef = useRef(intervalMs);
  const timerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!enabled || !rentalId) return;

    let cancelled = false;

    const tick = async () => {
      if (document.visibilityState !== "visible") {
        scheduleNext(backoffRef.current);
        return;
      }
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setState((s) => ({ ...s, pending: true }));
      try {
        const data = await getRentRoute(rentalId);
        if (cancelled) return;
        backoffRef.current = intervalMs;
        setState({ data, pending: false, error: null });
      } catch (e) {
        if (cancelled) return;
        backoffRef.current = Math.min(
          MAX_BACKOFF_MS,
          backoffRef.current * 2,
        );
        const msg = e instanceof Error ? e.message : "route_failed";
        setState((s) => ({ ...s, pending: false, error: msg }));
      } finally {
        if (!cancelled) scheduleNext(backoffRef.current);
      }
    };

    const scheduleNext = (delay: number) => {
      if (cancelled) return;
      timerRef.current = window.setTimeout(tick, delay);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        if (timerRef.current) window.clearTimeout(timerRef.current);
        backoffRef.current = intervalMs;
        void tick();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    void tick();

    return () => {
      cancelled = true;
      if (timerRef.current) window.clearTimeout(timerRef.current);
      abortRef.current?.abort();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [enabled, rentalId, intervalMs]);

  return state;
}
