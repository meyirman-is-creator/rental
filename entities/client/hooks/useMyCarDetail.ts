"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchMyCarDetail } from "@/entities/client/api/my-car-detail-api";
import type {
  MonthStats,
  MyCarDetailResponse,
  MyCarDetailVehicle,
  TripItem,
} from "@/shared/types/my-car-detail";

interface UseMyCarDetailParams {
  carId: string | null | undefined;
  month: number | null | undefined;
  year: number | null | undefined;
}

interface UseMyCarDetailState {
  vehicle: MyCarDetailVehicle | null;
  selected: MonthStats | null;
  trips: TripItem[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

type State = {
  data: MyCarDetailResponse | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "request" }
  | { type: "success"; data: MyCarDetailResponse }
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

export function useMyCarDetail({
  carId,
  month,
  year,
}: UseMyCarDetailParams): UseMyCarDetailState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  const refetch = useCallback(() => {
    if (!carId || month == null || year == null) return;
    dispatch({ type: "request" });
    fetchMyCarDetail(carId, month, year)
      .then((data) => dispatch({ type: "success", data }))
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Unknown error";
        dispatch({ type: "error", error: message });
      });
  }, [carId, month, year]);

  useEffect(() => {
    if (!carId || month == null || year == null) return;
    let cancelled = false;
    dispatch({ type: "request" });
    fetchMyCarDetail(carId, month, year)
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
  }, [carId, month, year, state.tick]);

  return {
    vehicle: state.data?.vehicle ?? null,
    selected: state.data?.selected ?? null,
    trips: state.data?.trips ?? [],
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
