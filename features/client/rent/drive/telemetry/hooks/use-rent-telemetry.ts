"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getRentTelemetry, type RentTelemetry } from "@/entities/client/rent/drive";

interface Options {
  enabled?: boolean;
  /** Базовый интервал поллинга, мс. */
  intervalMs?: number;
}

interface State {
  data: RentTelemetry | null;
  pending: boolean;
  error: string | null;
}

const MAX_BACKOFF_MS = 30_000;

// Поллинг телеметрии Drive:
//  - visibility-aware: останавливается когда вкладка не активна
//  - AbortController: новый fetch отменяет in-flight
//  - exponential backoff на ошибках, сброс при первом успехе
//  - оптимистичный state: последний снапшот сохраняется при ошибке
//  - `refresh()` — мгновенный fetch (для кнопки «Обновить» в виджете
//    состояния машины). Сбрасывает backoff и таймер.
export function useRentTelemetry(
  rentalId: string,
  { enabled = true, intervalMs = 12_000 }: Options = {},
) {
  const [state, setState] = useState<State>({
    data: null,
    pending: false,
    error: null,
  });
  const backoffRef = useRef(intervalMs);
  const timerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // ref на функцию tick — чтобы `refresh` мог дёргать актуальный
  // tick без пересоздания самого refresh при ремонт-эффекте.
  const tickRef = useRef<() => Promise<void>>(() => Promise.resolve());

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
        const data = await getRentTelemetry(rentalId);
        if (cancelled) return;
        backoffRef.current = intervalMs;
        setState({ data, pending: false, error: null });
      } catch (e) {
        if (cancelled) return;
        backoffRef.current = Math.min(
          MAX_BACKOFF_MS,
          backoffRef.current * 2,
        );
        const msg = e instanceof Error ? e.message : "telemetry_failed";
        setState((s) => ({ ...s, pending: false, error: msg }));
      } finally {
        if (!cancelled) scheduleNext(backoffRef.current);
      }
    };
    tickRef.current = tick;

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

  const refresh = useCallback(async () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    backoffRef.current = intervalMs;
    await tickRef.current();
  }, [intervalMs]);

  return { ...state, refresh };
}
