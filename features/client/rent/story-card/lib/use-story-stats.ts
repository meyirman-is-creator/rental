"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import {
  getStoryStats,
  type StoryStats,
} from "@/entities/client/rent/story-card";

// Хук над GET /rentals/{id}/story-stats. Загружает один раз при
// монтировании / изменении rentalId+locale, отменяет через AbortController.
// React-query в проекте не используется — идём по паттерну других
// entities-хуков.
//
// Reset статуса в "loading" делаем во время рендера при смене deps
// (стандартный React-паттерн reset-derived-state) — React 19 не даёт
// setState в effect body, но во время рендера это допустимо.

export type StoryStatsState =
  | { status: "loading" }
  | { status: "ready"; stats: StoryStats }
  | { status: "error"; message: string };

export function useStoryStats(
  rentalId: string,
  locale: Locale,
): StoryStatsState {
  const [state, setState] = useState<StoryStatsState>({ status: "loading" });
  // Прошлые deps держим в state (не ref) — React 19 запрещает читать/писать
  // refs во время рендера. Стандартный паттерн "reset state on prop change"
  // из React docs (Storing information from previous renders).
  const [prevDeps, setPrevDeps] = useState({ rentalId, locale });
  if (prevDeps.rentalId !== rentalId || prevDeps.locale !== locale) {
    setPrevDeps({ rentalId, locale });
    setState({ status: "loading" });
  }

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const stats = await getStoryStats({
          rentalId,
          locale,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setState({ status: "ready", stats });
      } catch (err) {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          message: err instanceof Error ? err.message : "stats error",
        });
      }
    })();
    return () => controller.abort();
  }, [rentalId, locale]);

  return state;
}
