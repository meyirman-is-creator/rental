"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { FileText, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useMechanicDocumentHtml,
  type MechanicDocumentSource,
} from "../../model/use-mechanic-document-html";
import styles from "./mechanic-document-viewer.module.scss";

export interface MechanicDocumentViewerProps {
  open: boolean;
  title: string;
  /**
   * Источник HTML. Передаётся стабильным объектом (мемоизируйте у вызывающего),
   * чтобы не дёргать перезагрузку на каждом ре-рендере.
   */
  source: MechanicDocumentSource | null;
  onClose: () => void;
}

export function MechanicDocumentViewer({
  open,
  title,
  source,
  onClose,
}: MechanicDocumentViewerProps) {
  const t = useTranslations("mechanicTerms.viewer");
  const activeSource = open ? source : null;
  const { html, loading, error, reload } = useMechanicDocumentHtml(activeSource);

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
          <span>{t("error")}</span>
          <button type="button" className={styles.retryBtn} onClick={reload}>
            {t("retry")}
          </button>
        </div>
      );
    }
    if (html) {
      // Iframe полностью изолирует стили и шрифты документа от внешнего приложения.
      return (
        <iframe
          className={styles.docIframe}
          title={title}
          srcDoc={html}
          sandbox="allow-same-origin"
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
            aria-label={t("close")}
          >
            <X size={20} strokeWidth={1.8} aria-hidden />
          </button>
        </header>

        <div className={styles.body}>{body}</div>

        <footer className={styles.footer}>
          <button type="button" className={styles.ctaBtn} onClick={onClose}>
            {t("close")}
          </button>
        </footer>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
