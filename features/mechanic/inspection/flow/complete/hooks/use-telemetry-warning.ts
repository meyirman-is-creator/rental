"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { authFetch } from "@/entities/auth/session";
import { refreshInspectionTelemetry } from "@/entities/mechanic/inspection/flow";
import { getRestApiOrigin } from "@/shared/network";
import type { InspectionTelemetry } from "@/entities/mechanic/inspection/flow";

interface Options {
  /** false — таймер не запускается; первый fetch не делается. */
  enabled: boolean;
  /** Polling-интервал в мс. По умолчанию 2000 (под complete-step). */
  intervalMs?: number;
}

const BASE_INTERVAL_MS = 2000;
const MAX_BACKOFF_MS = 30000;

// UX-карточка «Состояние машины» на complete-step: фоновый polling
// раз в `intervalMs` (по умолчанию 2 с) + ручной `refresh()` для
// кнопки «Обновить». Возвращаемая сигнатура `{data, pending, refresh}`
// обратно-совместима с прежним one-shot-вариантом этого хука.
//
// Подробности:
// - AbortController отменяет in-flight fetch при unmount и при каждом
//   следующем тике (чтобы не было гонок ответов из разных тиков).
// - При `document.visibilityState !== "visible"` (вкладку свернули,
//   приложение в фоне) — таймер останавливается, чтобы не палить
//   vehicle_api в фоне; на `visibilitychange` обратно — запускаем.
// - На сетевой ошибке включается экспоненциальный backoff
//   (2 → 4 → 8 → … → 30 c), сброс на первом успехе.
// - `refresh()` — единичный fetch вне расписания; обновляет `data`
//   и `pending`, но не сбрасывает backoff таймера.
export function useTelemetryWarning(
  rentalId: string,
  options: boolean | Options,
) {
  // Backward-compat: раньше второй аргумент был `enabled: boolean`.
  const opts: Options =
    typeof options === "boolean"
      ? { enabled: options }
      : options;
  const enabled = opts.enabled;
  const intervalMs = opts.intervalMs ?? BASE_INTERVAL_MS;

  const [data, setData] = useState<InspectionTelemetry | null>(null);
  const [pending, setPending] = useState(false);

  // refs — стабильные, не вызывают re-render
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backoffRef = useRef<number>(intervalMs);
  const aliveRef = useRef(true);

  const fetchOnce = useCallback(async (): Promise<void> => {
    if (!rentalId) return;
    // Отменяем предыдущий, открываем новый
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setPending(true);
    try {
      const url = `${getRestApiOrigin()}/api/v2/mechanic-inspections/${encodeURIComponent(
        rentalId,
      )}/telemetry`;
      const res = await authFetch(url, { method: "GET", signal: ac.signal });
      const t = (await res.json()) as InspectionTelemetry;
      if (!aliveRef.current || ac.signal.aborted) return;
      setData(t);
      backoffRef.current = intervalMs; // сброс backoff на успехе
    } catch (err) {
      if (ac.signal.aborted) return;
      if (!aliveRef.current) return;
      // Не затираем data — оставляем последний успешный snapshot.
      // Только переключаем backoff.
      backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF_MS);
      // На fetch-error выставляем «нет данных» только если data ещё
      // никогда не приходило (первый запрос упал).
      setData((prev) =>
        prev ?? {
          available: false,
          ok: false,
          errors: [],
          error: err instanceof Error ? err.message : String(err),
          is_engine_on: null,
          is_ignition_on: null,
          is_hood_open: null,
          front_right_door_open: null,
          front_left_door_open: null,
          rear_left_door_open: null,
          rear_right_door_open: null,
          front_right_door_locked: null,
          front_left_door_locked: null,
          rear_left_door_locked: null,
          rear_right_door_locked: null,
          central_locks_locked: null,
          front_left_window_closed: null,
          front_right_window_closed: null,
          rear_left_window_closed: null,
          rear_right_window_closed: null,
          is_trunk_open: null,
          is_handbrake_on: null,
          are_lights_on: null,
          is_light_auto_mode_on: null,
        },
      );
    } finally {
      if (aliveRef.current) setPending(false);
    }
  }, [rentalId, intervalMs]);

  // Главный эффект: запуск/останов polling-таймера. `enabled`,
  // visibility-state, и rentalId — управляющие сигналы.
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
          // Не палим vehicle_api в фоне — просто планируем следующий
          // тик; когда вкладка снова станет видимой, visibilitychange
          // дёрнет refresh.
          scheduleNext();
          return;
        }
        await fetchOnce();
        scheduleNext();
      }, backoffRef.current);
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        // Свежий refetch — пользователь вернулся к вкладке, нужны
        // актуальные данные сразу, не ждать следующего тика.
        void fetchOnce();
      }
    };

    document.addEventListener("visibilitychange", onVisible);

    // Первый запрос — сразу, без задержки.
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

  // Публичный `refresh()` — для кнопки «Обновить». Дёргает fetch
  // немедленно; продолжающийся таймер не сбивается.
  const refresh = useCallback(async () => {
    if (!rentalId) return null;
    await fetchOnce();
    return null;
  }, [rentalId, fetchOnce]);

  // `hardRefresh()` — POST /telemetry/refresh: обходит кеш backend'а,
  // дёргает live-запрос к GLONASS через cars_v2 /vehicles/refresh/{imei}.
  // Используется кнопкой «Обновить» на VehicleStateCard, когда обычный GET
  // возвращает залипший капот/двери. 429 (rate-limit) → оставляем `data`
  // как есть и просим фронт показать cooldown.
  const hardRefresh = useCallback(async () => {
    if (!rentalId) return null;
    abortRef.current?.abort();
    setPending(true);
    try {
      const t = await refreshInspectionTelemetry(rentalId);
      if (!aliveRef.current) return null;
      setData(t);
      backoffRef.current = intervalMs;
    } catch (err) {
      if (!aliveRef.current) return null;
      // Оставляем предыдущий snapshot: юзер увидит старые данные вместо
      // «нет данных» — это лучше UX, чем прыжок в error-state после
      // короткого 429.
      backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF_MS);
      // Пробрасываем ошибку наверх — VehicleStateCard решает как показать
      // (например: показать toast «Слишком часто, подождите N сек»).
      throw err;
    } finally {
      if (aliveRef.current) setPending(false);
    }
    return null;
  }, [rentalId, intervalMs]);

  return { data, pending, refresh, hardRefresh };
}
