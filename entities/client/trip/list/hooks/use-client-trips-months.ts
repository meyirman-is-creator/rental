"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchClientTripsMonths } from "../api/get-client-trips-months";
import type {
  ClientMonthOption,
  ClientTripsMonthsResponse,
} from "../model/types";

interface UseClientTripsMonthsState {
  months: ClientMonthOption[];
  defaultSelection: ClientMonthOption | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

type State = {
  data: ClientTripsMonthsResponse | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "refetch" }
  | { type: "success"; data: ClientTripsMonthsResponse }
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

export function useClientTripsMonths(): UseClientTripsMonthsState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const refetch = useCallback(() => dispatch({ type: "refetch" }), []);

  useEffect(() => {
    let cancelled = false;
    fetchClientTripsMonths()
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
  }, [state.tick]);

  const months = state.data?.months ?? [];
  const defaultSelection =
    months.length > 0 ? months[0] : (state.data?.default_selection ?? null);

  return {
    months,
    defaultSelection,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
