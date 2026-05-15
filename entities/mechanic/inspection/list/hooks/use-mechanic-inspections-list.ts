"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchMechanicInspectionsList } from "../api/get-mechanic-inspections-list";
import type {
  MechanicInspectionListItem,
  MechanicInspectionMonthStats,
  MechanicInspectionsListResponse,
} from "../model/types";

interface UseMechanicInspectionsListParams {
  month: number | null | undefined;
  year: number | null | undefined;
}

interface UseMechanicInspectionsListState {
  selected: MechanicInspectionMonthStats | null;
  inspections: MechanicInspectionListItem[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

type State = {
  data: MechanicInspectionsListResponse | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "request" }
  | { type: "success"; data: MechanicInspectionsListResponse }
  | { type: "error"; error: string };

const INITIAL_STATE: State = {
  data: null,
  loading: false,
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
    default:
      return state;
  }
}

export function useMechanicInspectionsList({
  month,
  year,
}: UseMechanicInspectionsListParams): UseMechanicInspectionsListState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  const refetch = useCallback(() => {
    if (month == null || year == null) return;
    dispatch({ type: "request" });
    fetchMechanicInspectionsList(month, year)
      .then((data) => dispatch({ type: "success", data }))
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Unknown error";
        dispatch({ type: "error", error: message });
      });
  }, [month, year]);

  useEffect(() => {
    if (month == null || year == null) return;
    let cancelled = false;
    dispatch({ type: "request" });
    fetchMechanicInspectionsList(month, year)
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
  }, [month, year, state.tick]);

  return {
    selected: state.data?.selected ?? null,
    inspections: state.data?.inspections ?? [],
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
