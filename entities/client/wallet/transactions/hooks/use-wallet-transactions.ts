"use client";

import { useCallback, useEffect, useReducer } from "react";
import { fetchWalletTransactions } from "../api/get-wallet-transactions";
import type {
  WalletTransactionDto,
  WalletTransactionsCounts,
  WalletTransactionsResponseDto,
  WalletTxKind,
} from "../model/types";

interface UseWalletTransactionsParams {
  kind: WalletTxKind;
  limit?: number;
}

interface UseWalletTransactionsState {
  transactions: WalletTransactionDto[];
  total: number;
  counts: WalletTransactionsCounts;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const EMPTY_COUNTS: WalletTransactionsCounts = {
  all: 0,
  in: 0,
  out: 0,
  neu: 0,
};

type State = {
  data: WalletTransactionsResponseDto | null;
  loading: boolean;
  error: string | null;
  tick: number;
};

type Action =
  | { type: "request" }
  | { type: "refetch" }
  | { type: "success"; data: WalletTransactionsResponseDto }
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
      return { ...state, loading: true, error: null };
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

export function useWalletTransactions(
  { kind, limit = 1000 }: UseWalletTransactionsParams,
): UseWalletTransactionsState {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const refetch = useCallback(() => dispatch({ type: "refetch" }), []);

  useEffect(() => {
    let cancelled = false;
    dispatch({ type: "request" });
    fetchWalletTransactions({ kind, limit })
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
  }, [kind, limit, state.tick]);

  return {
    transactions: state.data?.transactions ?? [],
    total: state.data?.total ?? 0,
    counts: state.data?.counts ?? EMPTY_COUNTS,
    loading: state.loading,
    error: state.error,
    refetch,
  };
}
