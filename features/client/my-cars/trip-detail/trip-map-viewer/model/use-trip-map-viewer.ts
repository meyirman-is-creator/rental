"use client";

import { useCallback, useEffect, useState } from "react";

interface UseTripMapViewerResult {
  fullscreen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

/**
 * Держит состояние «развёрнута ли карта маршрута на весь экран».
 * Пока открыта — блокирует body scroll и вешает handler на Escape.
 *
 * Точки маршрута (в т.ч. lat/lon 0,0) не обрабатываются здесь: API `/trips/.../route`
 * отфильтровывает их на бэкенде, на клиенте см. `filterInvalidRouteCoordinates` в
 * `trip-map-viewer` и использование в `TripMapCanvas`.
 */
export function useTripMapViewer(): UseTripMapViewerResult {
  const [fullscreen, setFullscreen] = useState(false);

  const open = useCallback(() => setFullscreen(true), []);
  const close = useCallback(() => setFullscreen(false), []);
  const toggle = useCallback(() => setFullscreen((v) => !v), []);

  useEffect(() => {
    if (!fullscreen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [fullscreen, close]);

  return { fullscreen, open, close, toggle };
}
