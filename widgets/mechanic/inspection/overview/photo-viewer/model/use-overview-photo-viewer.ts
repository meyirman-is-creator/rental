"use client";

import { useCallback, useMemo, useState } from "react";

export interface OverviewPhotoViewerState {
  /** Список фото в галерее. Для одиночного просмотра — массив из одного URL. */
  urls: string[];
  /** Текущий индекс. Гарантированно в диапазоне [0, urls.length - 1]. */
  index: number;
  title: string;
}

function clampIndex(i: number, len: number): number {
  if (len <= 0) return 0;
  if (i < 0) return 0;
  if (i >= len) return len - 1;
  return i;
}

// Дубль `useMechanicPhotoViewer` из `features/mechanic/profile`.
// active-страница осмотра не реюзит фичу profile'а — у неё свой viewer
// с навигацией, не перекрывающей фото. Логика идентичная: открыть
// одиночное / открыть галерею / setIndex / next-prev / закрыть.
export function useOverviewPhotoViewer() {
  const [state, setState] = useState<OverviewPhotoViewerState | null>(null);

  const openPhoto = useCallback((url: string, title: string) => {
    const u = url?.trim();
    if (u) setState({ urls: [u], index: 0, title });
  }, []);

  const openPhotos = useCallback(
    (urls: string[], index: number, title: string) => {
      const cleaned = (urls ?? [])
        .map((u) => (typeof u === "string" ? u.trim() : ""))
        .filter((u) => u.length > 0);
      if (cleaned.length === 0) return;
      setState({
        urls: cleaned,
        index: clampIndex(index, cleaned.length),
        title,
      });
    },
    [],
  );

  const closePhoto = useCallback(() => setState(null), []);

  const setIndex = useCallback((i: number) => {
    setState((prev) =>
      prev ? { ...prev, index: clampIndex(i, prev.urls.length) } : prev,
    );
  }, []);

  const next = useCallback(() => {
    setState((prev) => {
      if (!prev) return prev;
      const ni = prev.index + 1;
      if (ni >= prev.urls.length) return prev;
      return { ...prev, index: ni };
    });
  }, []);

  const prev = useCallback(() => {
    setState((prevState) => {
      if (!prevState) return prevState;
      const pi = prevState.index - 1;
      if (pi < 0) return prevState;
      return { ...prevState, index: pi };
    });
  }, []);

  const viewer = useMemo(() => {
    if (!state) return null;
    return {
      ...state,
      url: state.urls[state.index] ?? null,
    };
  }, [state]);

  return {
    viewer,
    openPhoto,
    openPhotos,
    closePhoto,
    setIndex,
    next,
    prev,
    isOpen: state != null,
  };
}
