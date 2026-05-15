"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchMechanicProfile } from "../api/get-mechanic-profile";
import type { MechanicProfile } from "../model/types";

interface UseMechanicProfileState {
  profile: MechanicProfile | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

type State = {
  data: MechanicProfile | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "request" }
  | { type: "success"; data: MechanicProfile }
  | { type: "error"; error: string };

const INITIAL_STATE: State = {
  data: null,
  loading: true,
  error: null,
  tick: 0,
};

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

export function useMechanicProfile(): UseMechanicProfileState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const refetch = useCallback(() => dispatch({ type: "request" }), []);

  useEffect(() => {
    let cancelled = false;
    fetchMechanicProfile()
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

  return {
    profile: state.data,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
