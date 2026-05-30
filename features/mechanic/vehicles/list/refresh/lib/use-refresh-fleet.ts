"use client";

import { useCallback, useState } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import {
  fetchMechanicFleet,
  setFleetSnapshot,
  setFleetLastUpdated,
} from "@/entities/mechanic/vehicle";

export function useRefreshFleet() {
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const snapshot = await fetchMechanicFleet();
      dispatch(setFleetSnapshot(snapshot));
      dispatch(setFleetLastUpdated(new Date().toISOString()));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  return { refresh, refreshing, error };
}
