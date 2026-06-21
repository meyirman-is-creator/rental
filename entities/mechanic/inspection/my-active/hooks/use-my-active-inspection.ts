"use client";

import { useCallback, useEffect, useReducer } from "react";
import { getMyActiveInspection } from "../api/get-my-active-inspection";
import type { MyActiveInspection } from "../model/types";

interface State {
  data: MyActiveInspection | null;
  loading: boolean;
  error: string | null;
  tick: number;
}

type Action =
  | { type: "request" }
  | { type: "success"; data: MyActiveInspection }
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

export function useMyActiveInspection() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const refetch = useCallback(() => dispatch({ type: "request" }), []);

  useEffect(() => {
    let cancelled = false;
    getMyActiveInspection()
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
    data: state.data,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
