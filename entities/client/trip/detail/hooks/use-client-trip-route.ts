"use client";

import { useCallback, useRef, useState } from "react";
import { fetchClientTripRoute } from "../api/get-client-trip-route";
import type { ClientTripRoute } from "../model/types";

interface UseClientTripRouteState {
  route: ClientTripRoute | null;
  loading: boolean;
  loaded: boolean;
  error: string | null;
  load: () => void;
  reset: () => void;
}

export function useClientTripRoute(
  tripId: string | null | undefined,
): UseClientTripRouteState {
  const [route, setRoute] = useState<ClientTripRoute | null>(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inflight = useRef(false);

  const load = useCallback(() => {
    if (!tripId) return;
    if (inflight.current) return;
    if (loaded && !error) return;
    inflight.current = true;
    setLoading(true);
    setError(null);
    fetchClientTripRoute(tripId)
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
  }, [tripId, loaded, error]);

  const reset = useCallback(() => {
    setRoute(null);
    setLoaded(false);
    setError(null);
    setLoading(false);
    inflight.current = false;
  }, []);

  return { route, loading, loaded, error, load, reset };
}
