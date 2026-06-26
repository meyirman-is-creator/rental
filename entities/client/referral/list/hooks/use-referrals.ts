"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchReferrals } from "../api/get-referrals";
import type { ReferralListItem } from "../model/types";

export interface UseReferralsState {
  items: ReferralListItem[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refetch: () => void;
}

interface UseReferralsParams {
  pageSize?: number;
}

export function useReferrals({
  pageSize = 20,
}: UseReferralsParams = {}): UseReferralsState {
  const [items, setItems] = useState<ReferralListItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [offset, setOffset] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState<number>(0);
  const inFlight = useRef<AbortController | null>(null);

  const loadInitial = useCallback(() => {
    inFlight.current?.abort();
    const ac = new AbortController();
    inFlight.current = ac;
    setLoading(true);
    setError(null);
    fetchReferrals({ limit: pageSize, offset: 0 })
      .then((page) => {
        if (ac.signal.aborted) return;
        setItems(page.items);
        setTotal(page.total);
        setOffset(page.items.length);
      })
      .catch((err: unknown) => {
        if (ac.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Unknown error");
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });
  }, [pageSize]);

  useEffect(() => {
    loadInitial();
    return () => inFlight.current?.abort();
  }, [loadInitial, tick]);

  const hasMore = items.length < total;

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetchReferrals({ limit: pageSize, offset })
      .then((page) => {
        setItems((prev) => [...prev, ...page.items]);
        setTotal(page.total);
        setOffset((prev) => prev + page.items.length);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unknown error");
      })
      .finally(() => setLoadingMore(false));
  }, [hasMore, loading, loadingMore, offset, pageSize]);

  const refetch = useCallback(() => setTick((v) => v + 1), []);

  return {
    items,
    total,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refetch,
  };
}
