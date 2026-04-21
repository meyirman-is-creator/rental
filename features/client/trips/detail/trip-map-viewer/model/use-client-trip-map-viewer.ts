"use client";

import { useCallback, useEffect, useState } from "react";

interface UseClientTripMapViewerResult {
  fullscreen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

/**
 * Держит состояние «развёрнута ли карта маршрута на весь экран» для клиентской
 * страницы поездки. Пока открыта — блокирует body scroll и вешает handler на Escape.
 */
export function useClientTripMapViewer(): UseClientTripMapViewerResult {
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
