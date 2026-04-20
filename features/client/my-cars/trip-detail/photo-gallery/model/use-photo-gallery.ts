"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

interface UsePhotoGalleryResult {
  scrollRef: RefObject<HTMLDivElement | null>;
  activeIndex: number;
  indexLabel: string;
}

/**
 * Отслеживает «активное» фото в горизонтальном скроллере по IntersectionObserver.
 * Возвращает ref-контейнер и 1-based индекс ближайшего по центру фото + «1/10» лейбл.
 */
export function usePhotoGallery(total: number): UsePhotoGalleryResult {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [rawActiveIndex, setActiveIndex] = useState(0);

  // Зажимаем индекс в границы текущего total, чтобы при смене списка не хранить
  // устаревшее значение. Сам state не трогаем в render-фазе.
  const activeIndex =
    total === 0 ? 0 : Math.min(rawActiveIndex, Math.max(0, total - 1));

  useEffect(() => {
    if (!scrollRef.current || total === 0) return;
    const root = scrollRef.current;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-photo-index]"));
    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = activeIndex;
        let bestRatio = 0;
        for (const e of entries) {
          const idxAttr = (e.target as HTMLElement).dataset.photoIndex;
          const idx = idxAttr ? Number(idxAttr) : NaN;
          if (Number.isNaN(idx)) continue;
          if (e.intersectionRatio > bestRatio) {
            bestRatio = e.intersectionRatio;
            bestIdx = idx;
          }
        }
        if (bestRatio > 0) setActiveIndex(bestIdx);
      },
      {
        root,
        threshold: [0.5, 0.75, 1],
      },
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [total, activeIndex]);

  const indexLabel = useMemo(() => {
    if (total === 0) return "";
    return `${Math.min(activeIndex + 1, total)}/${total}`;
  }, [activeIndex, total]);

  return { scrollRef, activeIndex, indexLabel };
}

/** Хук подсчёта «индекс/всего» без observer (чиcлом и строкой). */
export function useLightboxState(total: number) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const open = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= total) return;
      setOpenIndex(idx);
    },
    [total],
  );

  const close = useCallback(() => setOpenIndex(null), []);

  const next = useCallback(() => {
    setOpenIndex((i) => (i == null ? null : Math.min(total - 1, i + 1)));
  }, [total]);

  const prev = useCallback(() => {
    setOpenIndex((i) => (i == null ? null : Math.max(0, i - 1)));
  }, []);

  return { openIndex, open, close, next, prev };
}
