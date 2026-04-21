"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchClientTripDetail } from "../api/get-client-trip-detail";
import type { ClientTripDetail } from "../model/types";

interface UseClientTripDetailState {
  data: ClientTripDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

type State = {
  data: ClientTripDetail | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "request" }
  | { type: "success"; data: ClientTripDetail }
  | { type: "error"; error: string }
  | { type: "refetch" };

const INITIAL_STATE: State = {
  data: null,
  loading: true,
  error: null,
  tick: 0,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "request":
      return { ...state, loading: true, error: null };
    case "success":
      return { ...state, loading: false, error: null, data: action.data };
    case "error":
      return { ...state, loading: false, error: action.error };
    case "refetch":
      return { ...state, loading: true, error: null, tick: state.tick + 1 };
    default:
      return state;
  }
}

export function useClientTripDetail(
  tripId: string | null | undefined,
): UseClientTripDetailState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  const refetch = useCallback(() => dispatch({ type: "refetch" }), []);

  useEffect(() => {
    if (!tripId) return;
    let cancelled = false;
    dispatch({ type: "request" });
    fetchClientTripDetail(tripId)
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
  }, [tripId, state.tick]);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
