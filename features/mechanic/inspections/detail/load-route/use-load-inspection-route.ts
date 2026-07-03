"use client";

import { useCallback, useRef, useState } from "react";
import { fetchMechanicInspectionRoute } from "@/entities/mechanic/inspection/list";
import type { MechanicInspectionRoute } from "@/entities/mechanic/inspection/list";

interface UseLoadInspectionRouteResult {
  route: MechanicInspectionRoute | null;
  loading: boolean;
  loaded: boolean;
  error: string | null;
  /** Триггерится кнопкой «Загрузить маршрут» в DetailRoute-виджете. */
  load: () => void;
  /** Сбросить локально скэшированный маршрут. */
  reset: () => void;
}

// User-action «Загрузить маршрут осмотра». Маршрут не тянется автоматически:
// у длинных поездок список координат может быть тяжёлым, поэтому механик
// сначала видит превью, потом сам нажимает «Загрузить». Хук хранит локальный
// кэш загруженного маршрута + флаги loading/loaded/error и защищает от
// повторной загрузки через inflight-guard.
export function useLoadInspectionRoute(
  inspectionId: string | null | undefined,
): UseLoadInspectionRouteResult {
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
