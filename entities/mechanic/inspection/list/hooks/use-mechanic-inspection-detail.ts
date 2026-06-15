"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchMechanicInspectionDetail } from "../api/get-mechanic-inspection-detail";
import type { MechanicInspectionDetail } from "../model/detail-types";

interface UseMechanicInspectionDetailState {
  data: MechanicInspectionDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

type State = {
  data: MechanicInspectionDetail | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "request" }
  | { type: "success"; data: MechanicInspectionDetail }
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

export function useMechanicInspectionDetail(
  inspectionId: string | null | undefined,
): UseMechanicInspectionDetailState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const refetch = useCallback(() => dispatch({ type: "request" }), []);

  useEffect(() => {
    if (!inspectionId) return;
    let cancelled = false;
    fetchMechanicInspectionDetail(inspectionId)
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
  }, [inspectionId, state.tick]);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
