"use client";

import { useCallback, useEffect, useReducer } from "react";
import { getInspectionOverview } from "../api/get-inspection-overview";
import type { InspectionOverview } from "../model/types";

interface State {
  data: InspectionOverview | null;
  loading: boolean;
  error: string | null;
  tick: number;
}

type Action =
  | { type: "request" }
  | { type: "success"; data: InspectionOverview }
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

// Shared module-level cache: разные потребители одного rentalId (status-
// роутер `/{id}`, потом ControlInspectionPage внутри него) должны видеть
// одни и те же данные синхронно — иначе на заходе сначала открывается
// overview (status дефолтный PENDING), потом перерисовывается пульт.
// Кэш по rentalId: пройденный fetch отдаётся следующим хукам моментально,
// in-flight запрос делится — повторных HTTP не делаем.
const CACHE = new Map<string, InspectionOverview>();
const IN_FLIGHT = new Map<string, Promise<InspectionOverview>>();
type InvalidateListener = (rentalId: string) => void;
const INVALIDATE_LISTENERS = new Set<InvalidateListener>();

// Сбросить кэш конкретного осмотра и оповестить смонтированные хуки.
// Дёргается после мутаций, меняющих overview-поля: подпись 7_1
// (PENDING → IN_USE), 7_2 (контракты), POST /start, /complete.
// Иначе после router.push на `/{id}` status-router отдаст залипший
// PENDING и покажет Overview вместо Control.
export function invalidateInspectionOverview(rentalId: string): void {
  CACHE.delete(rentalId);
  IN_FLIGHT.delete(rentalId);
  for (const listener of INVALIDATE_LISTENERS) listener(rentalId);
}

function initialState(rentalId: string | null): State {
  if (rentalId && CACHE.has(rentalId)) {
    return {
      data: CACHE.get(rentalId) as InspectionOverview,
      loading: false,
      error: null,
      tick: 0,
    };
  }
  return { data: null, loading: true, error: null, tick: 0 };
}

// Хук overview-страницы — один источник правды для карточки активного
// осмотра. Дублирует паттерн `useMechanicInspectionDetail` (reducer-
// стейт + refetch), но бьёт только по `/overview` и отдаёт уже
// camelCase-схему `InspectionOverview`.
export function useInspectionOverviewData(rentalId: string | null) {
  const [state, dispatch] = useReducer(reducer, rentalId, initialState);
  const refetch = useCallback(() => {
    if (rentalId) {
      // Принудительный refresh — выкидываем кэш и in-flight, чтобы
      // следующий цикл точно сходил в сеть.
      CACHE.delete(rentalId);
      IN_FLIGHT.delete(rentalId);
    }
    dispatch({ type: "request" });
  }, [rentalId]);

  // Подписка на внешние инвалидации (`invalidateInspectionOverview`
  // после sign/start/complete) — смонтированный хук сразу перезапросит
  // свежий overview, status-router увидит обновлённый статус.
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
    // Если есть свежие данные в кэше и refetch не вызывался — не идём в
    // сеть. Это позволяет второму потребителю того же rentalId увидеть
    // данные синхронно (initialState уже подложил их).
    if (state.tick === 0 && CACHE.has(rentalId)) return;

    let cancelled = false;
    let promise = IN_FLIGHT.get(rentalId);
    if (!promise) {
      promise = getInspectionOverview(rentalId);
      IN_FLIGHT.set(rentalId, promise);
      // finally — снимаем in-flight независимо от успеха/ошибки.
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
