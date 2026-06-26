"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchReferralMe } from "../api/get-referral-me";
import type { ReferralMe } from "../model/types";

export interface UseReferralMeState {
  data: ReferralMe | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useReferralMe(): UseReferralMeState {
  const [data, setData] = useState<ReferralMe | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState<number>(0);
  const inFlight = useRef<AbortController | null>(null);

  const load = useCallback(() => {
    inFlight.current?.abort();
    const ac = new AbortController();
    inFlight.current = ac;
    setLoading(true);
    setError(null);
    fetchReferralMe()
      .then((next) => {
        if (ac.signal.aborted) return;
        setData(next);
      })
      .catch((err: unknown) => {
        if (ac.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Unknown error");
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });
  }, []);

  useEffect(() => {
    load();
    return () => inFlight.current?.abort();
  }, [load, tick]);

  const refetch = useCallback(() => setTick((v) => v + 1), []);
  return { data, loading, error, refetch };
}
