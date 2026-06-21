"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./overview-photo-viewer.module.scss";

export interface OverviewPhotoViewerProps {
  open: boolean;
  url?: string | null;
  urls?: string[];
  index?: number;
  onIndexChange?: (i: number) => void;
  title?: string;
  onClose: () => void;
  closeAriaLabel: string;
  prevAriaLabel?: string;
  nextAriaLabel?: string;
}

// Дубль `MechanicPhotoViewer` из `features/mechanic/profile`. Отличия:
//   - Кнопки prev/next вынесены в нижнюю панель (за пределы фото),
//     чтобы не перекрывать само изображение.
//   - Чуть другие отступы у body, чтобы фото имело максимальный размер.
export function OverviewPhotoViewer({
  open,
  url,
  urls,
  index,
  onIndexChange,
  title,
  onClose,
  closeAriaLabel,
  prevAriaLabel = "Previous photo",
  nextAriaLabel = "Next photo",
}: OverviewPhotoViewerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const gallery = (urls ?? []).filter((u) => typeof u === "string" && u.trim());
  const hasGallery = gallery.length > 0;
  const currentIndex = hasGallery
    ? Math.max(0, Math.min(index ?? 0, gallery.length - 1))
    : 0;
  const currentUrl = hasGallery ? gallery[currentIndex] : (url ?? null);
  const hasMany = hasGallery && gallery.length > 1;
  const hasPrev = hasMany && currentIndex > 0;
  const hasNext = hasMany && currentIndex < gallery.length - 1;

  const goPrev = useCallback(() => {
    if (!hasPrev || !onIndexChange) return;
    onIndexChange(currentIndex - 1);
  }, [hasPrev, currentIndex, onIndexChange]);

  const goNext = useCallback(() => {
    if (!hasNext || !onIndexChange) return;
    onIndexChange(currentIndex + 1);
  }, [hasNext, currentIndex, onIndexChange]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose, goPrev, goNext]);

  if (!open || !currentUrl?.trim() || !mounted) return null;

  const src = getImageUrl(currentUrl) ?? currentUrl;

  const node = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={title || closeAriaLabel}
    >
      <div className={styles.header}>
        <span className={styles.headerSpacer} aria-hidden />
        <div className={styles.titleWrap}>
          {title ? <h2 className={styles.title}>{title}</h2> : null}
          {hasMany ? (
            <span className={styles.counter} aria-live="polite">
              {currentIndex + 1} / {gallery.length}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label={closeAriaLabel}
        >
          <X size={22} strokeWidth={1.8} aria-hidden />
        </button>
      </div>
      <div className={styles.body}>
        <div className={styles.imageWrap}>
          <button
            type="button"
            className={styles.imageBtn}
            onClick={onClose}
            aria-label={closeAriaLabel}
          >
            <img src={src} alt="" className={styles.image} />
          </button>
        </div>
        {hasMany ? (
          <>
            <button
              type="button"
              className={`${styles.navBtn} ${styles.navPrev}`}
              onClick={goPrev}
              disabled={!hasPrev}
              aria-label={prevAriaLabel}
            >
              <ChevronLeft size={24} strokeWidth={2} aria-hidden />
            </button>
            <button
              type="button"
              className={`${styles.navBtn} ${styles.navNext}`}
              onClick={goNext}
              disabled={!hasNext}
              aria-label={nextAriaLabel}
            >
              <ChevronRight size={24} strokeWidth={2} aria-hidden />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );

  return createPortal(node, document.body);
}
