"use client";

import { useCallback, useRef, useState } from "react";
import { fetchMechanicInspectionRoute } from "../api/get-mechanic-inspection-route";
import type { MechanicInspectionRoute } from "../model/detail-types";

interface UseMechanicInspectionRouteState {
  route: MechanicInspectionRoute | null;
  loading: boolean;
  loaded: boolean;
  error: string | null;
  load: () => void;
  reset: () => void;
}

export function useMechanicInspectionRoute(
  inspectionId: string | null | undefined,
): UseMechanicInspectionRouteState {
  const [route, setRoute] = useState<MechanicInspectionRoute | null>(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inflight = useRef(false);

  const load = useCallback(() => {
    if (!inspectionId) return;
    if (inflight.current) return;
    if (loaded && !error) return;
    inflight.current = true;
    setLoading(true);
    setError(null);
    fetchMechanicInspectionRoute(inspectionId)
      .then((data) => {
        setRoute(data);
        setLoaded(true);
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
      })
      .finally(() => {
        inflight.current = false;
        setLoading(false);
      });
  }, [inspectionId, loaded, error]);

  const reset = useCallback(() => {
    setRoute(null);
    setLoaded(false);
    setError(null);
    setLoading(false);
    inflight.current = false;
  }, []);

  return { route, loading, loaded, error, load, reset };
}
