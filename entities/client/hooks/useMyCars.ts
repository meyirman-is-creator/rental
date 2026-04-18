"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchMyCars } from "@/entities/client/api/my-cars-api";
import type { MyCar, MyCarsFilters } from "@/shared/types/my-car";

interface UseMyCarsState {
  cars: MyCar[];
  filters: MyCarsFilters;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const EMPTY_FILTERS: MyCarsFilters = {
  body_types: [],
  auto_classes: [],
  brands: [],
};

type State = {
  cars: MyCar[];
  filters: MyCarsFilters;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "refetch" }
  | { type: "success"; cars: MyCar[]; filters: MyCarsFilters }
  | { type: "error"; error: string };

const INITIAL_STATE: State = {
  cars: [],
  filters: EMPTY_FILTERS,
  loading: true,
  error: null,
  tick: 0,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "refetch":
      return { ...state, loading: true, error: null, tick: state.tick + 1 };
    case "success":
      return {
        ...state,
        loading: false,
        error: null,
        cars: action.cars,
        filters: action.filters,
      };
    case "error":
      return { ...state, loading: false, error: action.error };
    default:
      return state;
  }
}

export function useMyCars(): UseMyCarsState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const refetch = useCallback(() => dispatch({ type: "refetch" }), []);

  useEffect(() => {
    let cancelled = false;
    fetchMyCars()
      .then((data) => {
        if (cancelled) return;
        dispatch({
          type: "success",
          cars: data.cars ?? [],
          filters: data.filters ?? EMPTY_FILTERS,
        });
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
    cars: state.cars,
    filters: state.filters,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
