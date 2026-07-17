"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import {
  getStoryStats,
  type StoryStats,
  type StoryStatsMeta,
} from "@/entities/client/rent/story-card";

// Хук над GET /rentals/{id}/story-stats с умным polling'ом.
//
// State-machine (см. StoryStatsState.status):
//   loading  — первый запрос, данных ещё нет
//   polling  — сервер стартовал job в GLONASSSoft (мета.status="polling"),
//              крутим короткие ре-запросы, пока не появится ready
//   ready    — snapshot доступен; stats заполнен, state = partial|final
//   stale    — ready + partial, прошло достаточно времени → тихо
//              re-fetch без флага refresh (сервер сам решит по throttle)
//   error    — окончательный провал или "not_available"
//
// Логика перезапросов:
//   * polling      → тайминг POLL_INTERVAL_MS, максимум POLL_MAX_ATTEMPTS.
//   * ready+partial → таймер SILENT_REFRESH_MS, потом refresh:false.
//   * ready+final  → никаких таймеров, живём вечно.
//   * error/not_available → без таймеров; юзер жмёт .refresh() руками.
//
// AbortController + запросов id — старые ответы, пришедшие после смены
// rentalId/locale или анмаунта, дискардим. React-query в проекте не
// используется, идём по паттерну других entities-хуков.

const POLL_INTERVAL_MS = 4_000;
const POLL_MAX_ATTEMPTS = 8;
const SILENT_REFRESH_MS = 45_000;

export type StoryStatsState =
  | { status: "loading" }
  | { status: "polling"; progressPct: number; attempts: number }
  | { status: "ready"; stats: StoryStats; freshness: "partial" | "final" }
  | { status: "stale"; stats: StoryStats }
  | { status: "error"; message: string; code?: string };

interface UseStoryStatsResult {
  state: StoryStatsState;
  /** Принудительный refresh (кнопка «Обновить» / перед share). */
  refresh: () => void;
}

function metaOf(stats: StoryStats): StoryStatsMeta | undefined {
  return stats._meta;
}

function inferState(stats: StoryStats): StoryStatsState {
  const meta = metaOf(stats);
  const status = meta?.status ?? "ready";

  if (status === "ready") {
    // state=final → замороженно; state=partial → живой; отсутствует →
    // считаем final (мок или старая версия backend без поля).
    const freshness: "partial" | "final" =
      meta?.state === "partial" ? "partial" : "final";
    return { status: "ready", stats, freshness };
  }

  if (status === "polling" || status === "pending") {
    return {
      status: "polling",
      progressPct: meta?.progress_pct ?? 0,
      attempts: 0,
    };
  }

  // not_available / error / timeout → error state
  const rawMsg =
    meta?.error?.message ??
    meta?.message ??
    (status === "not_available"
      ? "Данные поездки ещё не собраны."
      : "Не удалось получить данные поездки.");
  return {
    status: "error",
    message: rawMsg,
    code: meta?.error?.code ?? status,
  };
}

export function useStoryStats(
  rentalId: string,
  locale: Locale,
): UseStoryStatsResult {
  const [state, setState] = useState<StoryStatsState>({ status: "loading" });

  // Прошлые deps держим в state (не ref) — React 19 запрещает читать/писать
  // refs во время рендера. Стандартный паттерн "reset state on prop change"
  // из React docs (Storing information from previous renders).
  const [prevDeps, setPrevDeps] = useState({ rentalId, locale });
  if (prevDeps.rentalId !== rentalId || prevDeps.locale !== locale) {
    setPrevDeps({ rentalId, locale });
    setState({ status: "loading" });
  }

  // Живой ref под текущий AbortController — сбрасываем на каждом deps-change
  // и в самом effect'е.
  const abortRef = useRef<AbortController | null>(null);
  // Идентификатор актуального «поколения» запросов; при deps-change
  // инкрементим, все in-flight ответы старого поколения дискардим.
  const genRef = useRef(0);
  // Тайминги polling / silent-refresh хранятся как timeoutId — очищаем
  // на deps-change и unmount.
  const timerRef = useRef<number | null>(null);
  const pollAttemptsRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const doFetch = useCallback(
    async (opts: { refresh: boolean; gen: number }) => {
      // Отменяем предыдущий запрос того же поколения.
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const stats = await getStoryStats({
          rentalId,
          locale,
          refresh: opts.refresh,
          signal: controller.signal,
        });
        if (opts.gen !== genRef.current) return; // deps сменились — дропаем
        const next = inferState(stats);

        // polling → сохраняем счётчик попыток
        if (next.status === "polling") {
          const attempts = pollAttemptsRef.current + 1;
          pollAttemptsRef.current = attempts;
          setState({ ...next, attempts });

          if (attempts < POLL_MAX_ATTEMPTS) {
            clearTimer();
            timerRef.current = window.setTimeout(() => {
              if (opts.gen === genRef.current) {
                void doFetch({ refresh: false, gen: opts.gen });
              }
            }, POLL_INTERVAL_MS);
          } else {
            // Слишком много попыток — уходим в error, но с мягким текстом
            setState({
              status: "error",
              message:
                "Данные поездки не пришли за отведённое время. Попробуйте позже.",
              code: "poll_exhausted",
            });
          }
          return;
        }

        // ready / stale / error — сбрасываем polling-счётчик
        pollAttemptsRef.current = 0;
        clearTimer();

        if (next.status === "ready") {
          setState(next);
          // Партиальный snapshot — планируем тихий refetch через 45 сек.
          // final никаких таймеров.
          if (next.freshness === "partial") {
            timerRef.current = window.setTimeout(() => {
              if (opts.gen === genRef.current) {
                void doFetch({ refresh: false, gen: opts.gen });
              }
            }, SILENT_REFRESH_MS);
          }
          return;
        }

        setState(next);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (opts.gen !== genRef.current) return;
        pollAttemptsRef.current = 0;
        clearTimer();
        setState({
          status: "error",
          message: err instanceof Error ? err.message : "network error",
          code: "network",
        });
      }
    },
    [rentalId, locale, clearTimer],
  );

  // Основной effect: стартует первый запрос при deps-change / mount.
  // Микро-задержка перед fetch'ем нужна, чтобы React 19 StrictMode в dev
  // (mount → unmount → mount за один такт) не породил двух network-
  // запросов — первого, тут же отменённого cleanup'ом. 30мс перекрывают
  // окно двойного эффекта; в проде StrictMode не двумонтирует, лишний
  // frame незаметен.
  useEffect(() => {
    genRef.current += 1;
    pollAttemptsRef.current = 0;
    const gen = genRef.current;
    const startId = window.setTimeout(() => {
      void doFetch({ refresh: false, gen });
    }, 30);
    return () => {
      window.clearTimeout(startId);
      abortRef.current?.abort();
      clearTimer();
    };
  }, [doFetch, clearTimer]);

  const refresh = useCallback(() => {
    genRef.current += 1;
    pollAttemptsRef.current = 0;
    clearTimer();
    const gen = genRef.current;
    setState((prev) =>
      prev.status === "ready"
        ? { status: "stale", stats: prev.stats }
        : { status: "loading" },
    );
    void doFetch({ refresh: true, gen });
  }, [doFetch, clearTimer]);

  return { state, refresh };
}
