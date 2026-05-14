"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import styles from "./terms-pdf-viewer.module.scss";

export interface TermsPdfViewerProps {
  open: boolean;
  title: string;
  /** Public URL path, e.g. `/docs/online_pay.pdf` */
  src: string;
  onClose: () => void;
}

const LOAD_SAFETY_MS = 30_000;

export function TermsPdfViewer({ open, title, src, onClose }: TermsPdfViewerProps) {
  const t = useTranslations("clientTerms");
  const [loaded, setLoaded] = useState(false);
  const titleId = useId();

  const handleFrameLoad = useCallback(() => {
    setLoaded(true);
  }, []);

  useEffect(() => {
    const safety = window.setTimeout(() => {
      setLoaded(true);
    }, LOAD_SAFETY_MS);
    return () => clearTimeout(safety);
  }, [src]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const showSkeleton = !loaded;

  const content = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <h2 className={styles.title} id={titleId}>
            {title}
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t("viewer.close")}
          >
            <X size={20} strokeWidth={1.8} aria-hidden />
          </button>
        </header>
        <div className={styles.body}>
          {showSkeleton ? (
            <div
              className={styles.skeleton}
              role="status"
              aria-busy
              aria-live="polite"
            >
              <div className={styles.skeletonPage}>
                <span
                  className={`${styles.skeletonShimmer} ${styles.boneTitle}`}
                />
                {Array.from({ length: 10 }).map((_, i) => (
                  <span
                    key={i}
                    className={`${styles.skeletonShimmer} ${styles.boneBlock} ${
                      i % 3 === 1
                        ? styles.boneBlockShort
                        : i % 3 === 2
                          ? styles.boneBlockMid
                          : ""
                    }`}
                  />
                ))}
              </div>
              <span className={styles.srOnly}>{t("viewer.loadingPdf")}</span>
            </div>
          ) : null}
          <div className={styles.pdfFrameCrop}>
            <iframe
              className={`${styles.pdfFrame} ${!showSkeleton ? styles.pdfFrameVisible : ""}`}
              title={title}
              src={src}
              onLoad={handleFrameLoad}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
