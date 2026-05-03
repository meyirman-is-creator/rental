"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchMyGuarantors } from "../api/get-my-guarantors";
import type {
  MyGuarantorDto,
  MyGuarantorsResponseDto,
} from "../model/types";

interface UseMyGuarantorsState {
  items: MyGuarantorDto[];
  total: number;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

type State = {
  data: MyGuarantorsResponseDto | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "refetch" }
  | { type: "success"; data: MyGuarantorsResponseDto }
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

export function useMyGuarantors(): UseMyGuarantorsState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const refetch = useCallback(() => dispatch({ type: "refetch" }), []);

  useEffect(() => {
    let cancelled = false;
    fetchMyGuarantors()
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
    items: state.data?.items ?? [],
    total: state.data?.total ?? 0,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
