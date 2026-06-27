"use client";

import { useCallback, useEffect, useReducer } from "react";
import { getRentOverview } from "../api/get-overview";
import type { RentalOverview } from "../model/types";

interface State {
  data: RentalOverview | null;
  loading: boolean;
  error: string | null;
  tick: number;
}

type Action =
  | { type: "request" }
  | { type: "success"; data: RentalOverview }
  | { type: "error"; error: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "request":
      return { ...state, loading: true, error: null, tick: state.tick + 1 };
    case "success":
      return { ...state, loading: false, error: null, data: action.data };
    case "error":
      return { ...state, loading: false, error: action.error };
    default:
      return state;
  }
}

// Module-level кэш: status-router (`/[id]`) и Drive-страница внутри него
// должны видеть одни и те же данные синхронно — иначе на заходе сначала
// мигнёт overview-скелет, потом перерисуется. Кэш делится in-flight
// промисом, повторных HTTP не делаем.
const CACHE = new Map<string, RentalOverview>();
const IN_FLIGHT = new Map<string, Promise<RentalOverview>>();
type InvalidateListener = (rentalId: string) => void;
const INVALIDATE_LISTENERS = new Set<InvalidateListener>();

// Сбросить кэш конкретной аренды и оповестить смонтированные хуки —
// они перепрозвонят /overview. Нужно после мутаций, меняющих
// overview-поля: подпись 7_1 (`started_at`), POST /return/start
// (`return_started_at`), POST /complete (статус).
export function invalidateRentOverview(rentalId: string): void {
  CACHE.delete(rentalId);
  IN_FLIGHT.delete(rentalId);
  for (const listener of INVALIDATE_LISTENERS) listener(rentalId);
}

function initialState(rentalId: string | null): State {
  if (rentalId && CACHE.has(rentalId)) {
    return {
      data: CACHE.get(rentalId) as RentalOverview,
      loading: false,
      error: null,
      tick: 0,
    };
  }
  return { data: null, loading: true, error: null, tick: 0 };
}

// Один источник правды для Overview + Drive. Любая мутация на странице
// должна вызвать `refetch()` — это сбросит кэш и форсирует новый GET.
export function useRentOverviewData(rentalId: string | null) {
  const [state, dispatch] = useReducer(reducer, rentalId, initialState);
  const refetch = useCallback(() => {
    if (rentalId) {
      CACHE.delete(rentalId);
      IN_FLIGHT.delete(rentalId);
    }
    dispatch({ type: "request" });
  }, [rentalId]);

  // Подписка на внешние инвалидации (`invalidateRentOverview` после
  // подписей/start/complete) — компонент сразу перезапросит свежий
  // overview, не дожидаясь pull-to-refresh.
  useEffect(() => {
    const listener: InvalidateListener = (id) => {
      if (id !== rentalId) return;
      dispatch({ type: "request" });
    };
    INVALIDATE_LISTENERS.add(listener);
    return () => {
      INVALIDATE_LISTENERS.delete(listener);
    };
  }, [rentalId]);

  useEffect(() => {
    if (!rentalId) return;
    if (state.tick === 0 && CACHE.has(rentalId)) return;

    let cancelled = false;
    let promise = IN_FLIGHT.get(rentalId);
    if (!promise) {
      promise = getRentOverview(rentalId);
      IN_FLIGHT.set(rentalId, promise);
      promise.finally(() => {
        if (IN_FLIGHT.get(rentalId) === promise) {
          IN_FLIGHT.delete(rentalId);
        }
      });
    }

    promise
      .then((data) => {
        if (cancelled) return;
        CACHE.set(rentalId, data);
        dispatch({ type: "success", data });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Unknown error";
        dispatch({ type: "error", error: message });
      });
    return () => {
      cancelled = true;
    };
  }, [rentalId, state.tick]);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
