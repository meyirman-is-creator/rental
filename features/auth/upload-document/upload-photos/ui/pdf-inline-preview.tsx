"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import styles from "./pdf-inline-preview.module.scss";

if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
}

interface PdfInlinePreviewProps {
  url: string;
  errorMessage: string;
  openInNewTabLabel: string;
  /** When true, error state shows only text (e.g. parent supplies the open link). */
  hideFallbackLink?: boolean;
  /** Smaller max height for grid thumbnails (finish / review screen). */
  compact?: boolean;
}

export function PdfInlinePreview({
  url,
  errorMessage,
  openInNewTabLabel,
  hideFallbackLink,
  compact,
}: PdfInlinePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setWidth(Math.min(w, 520));
    });
    ro.observe(el);
    setWidth(Math.min(el.clientWidth || 320, 520));
    return () => ro.disconnect();
  }, []);

  const onLoadError = useCallback(() => {
    setLoadError(true);
  }, []);

  if (loadError) {
    return (
      <div className={styles.fallback}>
        <p className={styles.fallbackText}>{errorMessage}</p>
        {!hideFallbackLink && (
          <a href={url} target="_blank" rel="noopener noreferrer" className={styles.fallbackLink}>
            {openInNewTabLabel}
          </a>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={compact ? `${styles.wrap} ${styles.wrapCompact}` : styles.wrap}
    >
      <Document
        file={url}
        loading={<div className={styles.loading}>…</div>}
        onLoadError={onLoadError}
        className={styles.document}
      >
        <Page pageNumber={1} width={width} className={styles.page} renderTextLayer renderAnnotationLayer />
      </Document>
    </div>
  );
}
