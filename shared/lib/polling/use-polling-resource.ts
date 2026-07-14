"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UsePollingResourceArgs<T> {
  /** Ключ, при смене которого поллинг перезапускается (обычно rentalId). */
  key: string;
  /** Запрос ресурса (обычный GET). Может кидать/возвращать промис. */
  fetcher: (key: string) => Promise<T>;
  /** Force-refresh (обычно POST /.../refresh). Обходит кеш backend'а и
   *  дёргает live-запрос к внешнему провайдеру. Используется кнопкой
   *  «Обновить» на UI: `hardRefresh()`. */
  hardFetcher?: (key: string) => Promise<T>;
  enabled?: boolean;
  /** Базовый интервал между тиками, мс. */
  intervalMs?: number;
  /** Максимальный размер backoff при ошибках, мс. */
  maxBackoffMs?: number;
  /** Тег ошибки для fallback-сообщения (`<tag>_failed` если e не Error). */
  errorTag?: string;
}

export interface PollingResourceState<T> {
  data: T | null;
  pending: boolean;
  error: string | null;
  /** Мгновенный fetch тем же fetcher'ом: сбрасывает backoff и таймер. */
  refresh: () => Promise<void>;
  /** Force-refresh через POST endpoint (если задан `hardFetcher`).
   *  При отсутствии `hardFetcher` работает как обычный `refresh`. */
  hardRefresh: () => Promise<void>;
}

/**
 * Универсальный поллер: visibility-aware + AbortController + exp backoff +
 * `refresh()`. Используется для `useRentTelemetry` и `useRentRoute`.
 *
 * Что делает:
 * - Пока вкладка скрыта — не бьёт в сеть, только ждёт следующий тик.
 * - При ошибке удваивает интервал до `maxBackoffMs`; при успехе сбрасывает.
 * - При возврате в foreground — немедленный tick, backoff сбрасывается.
 * - `refresh()` дёргает актуальный tick через `tickRef`, чтобы не пересоздавать
 *   ссылку при каждом ре-эффекте.
 */
export function usePollingResource<T>({
  key,
  fetcher,
  hardFetcher,
  enabled = true,
  intervalMs = 12_000,
  maxBackoffMs = 30_000,
  errorTag = "poll",
}: UsePollingResourceArgs<T>): PollingResourceState<T> {
  const [state, setState] = useState<{
    data: T | null;
    pending: boolean;
    error: string | null;
  }>({
    data: null,
    pending: false,
    error: null,
  });
  const backoffRef = useRef(intervalMs);
  const timerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const tickRef = useRef<() => Promise<void>>(() => Promise.resolve());

  useEffect(() => {
    if (!enabled || !key) return;

    let cancelled = false;

    const scheduleNext = (delay: number) => {
      if (cancelled) return;
      timerRef.current = window.setTimeout(tick, delay);
    };

    const tick = async () => {
      if (document.visibilityState !== "visible") {
        scheduleNext(backoffRef.current);
        return;
      }
      abortRef.current?.abort();
      abortRef.current = new AbortController();
      setState((s) => ({ ...s, pending: true }));
      try {
        const data = await fetcher(key);
        if (cancelled) return;
        backoffRef.current = intervalMs;
        setState({ data, pending: false, error: null });
      } catch (e) {
        if (cancelled) return;
        backoffRef.current = Math.min(maxBackoffMs, backoffRef.current * 2);
        const msg = e instanceof Error ? e.message : `${errorTag}_failed`;
        setState((s) => ({ ...s, pending: false, error: msg }));
      } finally {
        if (!cancelled) scheduleNext(backoffRef.current);
      }
    };
    tickRef.current = tick;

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
  }, [enabled, key, intervalMs, maxBackoffMs, errorTag, fetcher]);

  const refresh = useCallback(async () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    backoffRef.current = intervalMs;
    await tickRef.current();
  }, [intervalMs]);

  const hardRefresh = useCallback(async () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (!hardFetcher || !key) {
      // Fallback: если force-refresh не сконфигурирован, работаем как
      // обычный refresh — юзер по крайней мере получит свежий кэш.
      backoffRef.current = intervalMs;
      await tickRef.current();
      return;
    }
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setState((s) => ({ ...s, pending: true }));
    try {
      const data = await hardFetcher(key);
      backoffRef.current = intervalMs;
      setState({ data, pending: false, error: null });
    } catch (e) {
      const msg = e instanceof Error ? e.message : `${errorTag}_refresh_failed`;
      setState((s) => ({ ...s, pending: false, error: msg }));
    } finally {
      // Резюмируем нормальный поллинг после force-refresh (в т.ч. на ошибке —
      // следующий обычный tick подтянет свежие данные из кеша).
      if (timerRef.current === null) {
        timerRef.current = window.setTimeout(
          () => void tickRef.current(),
          backoffRef.current,
        );
      }
    }
  }, [hardFetcher, key, intervalMs, errorTag]);

  return { ...state, refresh, hardRefresh };
}
