"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchMyCarMonths } from "../api/get-my-car-months";
import type {
  MyCarDetailVehicle,
  MyCarMonthsResponse,
  MonthOption,
} from "../model/types";

interface UseMyCarMonthsState {
  vehicle: MyCarDetailVehicle | null;
  months: MonthOption[];
  defaultSelection: MonthOption | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

type State = {
  data: MyCarMonthsResponse | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "refetch" }
  | { type: "success"; data: MyCarMonthsResponse }
  | { type: "error"; error: string };

const INITIAL_STATE: State = {
  data: null,
  loading: true,
  error: null,
  tick: 0,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "refetch":
      return { ...state, loading: true, error: null, tick: state.tick + 1 };
    case "success":
      return { ...state, loading: false, error: null, data: action.data };
    case "error":
      return { ...state, loading: false, error: action.error };
    default:
      return state;
  }
}

export function useMyCarMonths(
  carId: string | null | undefined,
): UseMyCarMonthsState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const refetch = useCallback(() => dispatch({ type: "refetch" }), []);

  useEffect(() => {
    if (!carId) return;
    let cancelled = false;
    fetchMyCarMonths(carId)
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
  }, [carId, state.tick]);

  const months = state.data?.months ?? [];
  // API returns months newest-first; default to the latest (first) month, not "first with trips"
  const defaultSelection =
    months.length > 0 ? months[0] : (state.data?.default_selection ?? null);

  return {
    vehicle: state.data?.vehicle ?? null,
    months,
    defaultSelection,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
