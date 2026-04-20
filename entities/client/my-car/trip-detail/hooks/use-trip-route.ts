"use client";

import { useCallback, useRef, useState } from "react";
import { fetchTripRoute } from "../api/get-trip-route";
import type { TripRoute } from "../model/types";

interface UseTripRouteState {
  route: TripRoute | null;
  loading: boolean;
  loaded: boolean;
  error: string | null;
  /** Загружает маршрут. Второй вызов без reset() — no-op, кроме случая когда была ошибка. */
  load: () => void;
  reset: () => void;
}

/**
 * Ленивая загрузка GPS-маршрута. Не дергается на mount — только по явному `load()`.
 * Предотвращает повторные запросы, если маршрут уже загружен или идёт запрос.
 */
export function useTripRoute(
  carId: string | null | undefined,
  tripId: string | null | undefined,
): UseTripRouteState {
  const [route, setRoute] = useState<TripRoute | null>(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inflight = useRef(false);

  const load = useCallback(() => {
    if (!carId || !tripId) return;
    if (inflight.current) return;
    if (loaded && !error) return;
    inflight.current = true;
    setLoading(true);
    setError(null);
    fetchTripRoute(carId, tripId)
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
  }, [carId, tripId, loaded, error]);

  const reset = useCallback(() => {
    setRoute(null);
    setLoaded(false);
    setError(null);
    setLoading(false);
    inflight.current = false;
  }, []);

  return { route, loading, loaded, error, load, reset };
}
