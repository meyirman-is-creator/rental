"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { FileText, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTermsDocumentHtml } from "../../model/use-terms-document-html";
import { termsDocUrl } from "../../model/types";
import styles from "./terms-document-viewer.module.scss";

export interface TermsDocumentViewerProps {
  open: boolean;
  title: string;
  /** HTML file inside /docs/html, e.g. "main_contract.html". */
  file: string;
  onClose: () => void;
}

export function TermsDocumentViewer({
  open,
  title,
  file,
  onClose,
}: TermsDocumentViewerProps) {
  const t = useTranslations("clientTerms");
  const url = open ? termsDocUrl(file) : null;
  const { html, loading, error, reload } = useTermsDocumentHtml(url);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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

  const body = (() => {
    if (loading && !html) {
      return (
        <div className={styles.state} role="status" aria-busy aria-live="polite">
          <span className={styles.spinner} aria-hidden />
          <span>{t("loading")}</span>
        </div>
      );
    }
    if (error) {
      return (
        <div className={`${styles.state} ${styles.stateError}`}>
          <span>{t("viewer.error")}</span>
          <button type="button" className={styles.retryBtn} onClick={reload}>
            {t("viewer.retry")}
          </button>
        </div>
      );
    }
    if (html) {
      // Раньше был <iframe srcDoc={html}> — в нативном WebView (Android/iOS)
      // srcdoc с большим HTML договора не рендерился. Прямая вставка
      // через dangerouslySetInnerHTML работает стабильно (проверено в
      // azv-webview). Источник — public/docs/html, доверенный.
      return (
        <div
          className={styles.docIframe}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    return null;
  })();

  const content = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.iconCircle} aria-hidden>
              <FileText size={16} strokeWidth={1.8} />
            </span>
            <h2 className={styles.title}>{title}</h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t("viewer.close")}
          >
            <X size={20} strokeWidth={1.8} aria-hidden />
          </button>
        </header>

        <div className={styles.body}>{body}</div>

        <footer className={styles.footer}>
          <button type="button" className={styles.ctaBtn} onClick={onClose}>
            {t("viewer.close")}
          </button>
        </footer>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
