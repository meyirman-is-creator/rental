"use client";

import React, { useEffect } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripPhotoLightboxProps {
  photos: string[];
  openIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  resolveUrl: (raw: string) => string;
}

export function ClientTripPhotoLightbox({
  photos,
  openIndex,
  onClose,
  onPrev,
  onNext,
  resolveUrl,
}: ClientTripPhotoLightboxProps) {
  const t = useTranslations("clientTripDetail");

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onPrev, onNext]);

  const url = photos[openIndex];
  if (!url) return null;

  return (
    <div className={styles.lightbox} role="dialog" aria-modal="true">
      <button
        type="button"
        className={styles.lightboxClose}
        onClick={onClose}
        aria-label={t("closeFullscreen")}
      >
        <X size={20} strokeWidth={1.8} aria-hidden />
      </button>

      <span className={styles.lightboxCounter}>
        {openIndex + 1}/{photos.length}
      </span>

      <div className={styles.lightboxImageWrap}>
        <img
          src={resolveUrl(url)}
          alt={`photo ${openIndex + 1}`}
          className={styles.lightboxImage}
        />
      </div>

      {photos.length > 1 && (
        <>
          <button
            type="button"
            className={`${styles.lightboxNav} ${styles.lightboxNavLeft}`}
            onClick={onPrev}
            aria-label="prev"
            disabled={openIndex === 0}
          >
            <ChevronLeft size={24} strokeWidth={1.8} aria-hidden />
          </button>
          <button
            type="button"
            className={`${styles.lightboxNav} ${styles.lightboxNavRight}`}
            onClick={onNext}
            aria-label="next"
            disabled={openIndex === photos.length - 1}
          >
            <ChevronRight size={24} strokeWidth={1.8} aria-hidden />
          </button>
        </>
      )}
    </div>
  );
}
