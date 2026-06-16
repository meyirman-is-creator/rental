"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { RetryImage } from "@/shared/ui/retry-image";
import styles from "./photo-viewer.module.scss";

export interface PhotoViewerItem {
  url: string;
  /** Подпись к кадру: «Передний правый угол», «Повреждение 3» и т.п. */
  label?: string;
}

interface PhotoViewerProps {
  items: PhotoViewerItem[];
  index: number;
  onClose: () => void;
  onIndexChange: (i: number) => void;
}

// Фуллскрин-просмотрщик. Свайп / стрелки / кнопки — переключают
// кадры; тап по фону или Esc — закрывает. Read-only.
// Одно место правды; ExteriorStep и MyPhotosPanel импортируют именно его.
export function PhotoViewer({
  items,
  index,
  onClose,
  onIndexChange,
}: PhotoViewerProps) {
  const t = useTranslations("mechanicInspectionFlow.myPhotos");
  const touchStartRef = useRef<number | null>(null);

  const prev = () => onIndexChange(Math.max(0, index - 1));
  const next = () => onIndexChange(Math.min(items.length - 1, index + 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, items.length]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    if (start == null) return;
    const dx = (e.changedTouches[0]?.clientX ?? start) - start;
    touchStartRef.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx > 0) prev();
    else next();
  };

  const item = items[index];
  if (!item) return null;

  return (
    <div
      className={styles.viewer}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t("photo", { current: index + 1, total: items.length })}
    >
      {/* Шапка-подпись поверх фото — что за ракурс/повреждение сейчас. */}
      <div className={styles.viewerCaption} onClick={(e) => e.stopPropagation()}>
        {item.label ? (
          <span className={styles.viewerCaptionLabel}>{item.label}</span>
        ) : null}
        <span className={styles.viewerCaptionCounter}>
          {index + 1} / {items.length}
        </span>
      </div>

      <button
        type="button"
        className={styles.viewerClose}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label={t("close")}
      >
        <X size={24} aria-hidden />
      </button>

      <button
        type="button"
        className={`${styles.viewerNav} ${styles.viewerPrev}`}
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
        disabled={index === 0}
        aria-label={t("prev")}
      >
        <ChevronLeft size={28} aria-hidden />
      </button>

      <div
        className={styles.viewerImgWrap}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <RetryImage src={item.url} className={styles.viewerImg} />
      </div>

      <button
        type="button"
        className={`${styles.viewerNav} ${styles.viewerNext}`}
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
        disabled={index === items.length - 1}
        aria-label={t("next")}
      >
        <ChevronRight size={28} aria-hidden />
      </button>
    </div>
  );
}
