"use client";

import React from "react";
import { CheckCircle2, Eye, FileText } from "lucide-react";
import { getImageUrl, isPdfUrl } from "@/shared/utils/imageUtils";
import styles from "./doc-thumb.module.scss";

export interface DocThumbProps {
  url: string | null | undefined;
  small?: boolean;
  onOpenClick?: () => void;
  openPhotoAriaLabel?: string;
}

export function DocThumb({
  url,
  small = false,
  onOpenClick,
  openPhotoAriaLabel,
}: DocThumbProps) {
  const src = getImageUrl(url);
  const isPdf = isPdfUrl(url);

  // PDF-превью: первую страницу показываем через <iframe> с подавленным
  // PDF-toolbar'ом, плюс ставим бейдж "PDF" сверху. iframe — `aria-hidden`
  // и без своего фокуса, чтобы по клику отрабатывала кнопка Eye, а не
  // встроенный PDF-viewer.
  const renderPreview = () => {
    if (!src) return <span className={styles.thumbPlaceholder} aria-hidden />;
    if (isPdf) {
      return (
        <>
          <iframe
            src={`${src}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
            title=""
            className={styles.thumbPdf}
            aria-hidden
            tabIndex={-1}
          />
          <span className={styles.pdfBadge} aria-hidden>
            <FileText size={small ? 11 : 12} strokeWidth={2} />
            PDF
          </span>
        </>
      );
    }
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img src={src} alt="" className={styles.thumbImg} />
    );
  };

  return (
    <div className={`${styles.thumb} ${small ? styles.thumbSmall : ""}`}>
      {renderPreview()}
      {url && onOpenClick && (
        <button
          type="button"
          className={`${styles.thumbOpen} ${small ? styles.thumbOpenSmall : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onOpenClick();
          }}
          aria-label={openPhotoAriaLabel ?? "Open photo"}
        >
          <Eye size={small ? 14 : 16} strokeWidth={1.8} aria-hidden />
        </button>
      )}
      {url && (
        <span className={styles.thumbCheck} aria-hidden>
          <CheckCircle2 size={small ? 14 : 16} strokeWidth={1.8} />
        </span>
      )}
    </div>
  );
}
