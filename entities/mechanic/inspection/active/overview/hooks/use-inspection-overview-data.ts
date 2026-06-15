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

const INITIAL: State = { data: null, loading: true, error: null, tick: 0 };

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

// Хук overview-страницы — один источник правды для карточки активного
// осмотра. Дублирует паттерн `useMechanicInspectionDetail` (reducer-
// стейт + refetch), но бьёт только по `/overview` и отдаёт уже
// camelCase-схему `InspectionOverview`.
export function useInspectionOverviewData(rentalId: string | null) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const refetch = useCallback(() => dispatch({ type: "request" }), []);

  useEffect(() => {
    if (!rentalId) return;
    let cancelled = false;
    getInspectionOverview(rentalId)
      .then((data) => {
        if (cancelled) return;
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
