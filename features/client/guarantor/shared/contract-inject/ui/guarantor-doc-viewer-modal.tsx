"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { X, FileText } from "lucide-react";
import styles from "./guarantor-doc-viewer-modal.module.scss";

interface GuarantorDocViewerModalProps {
  title: string;
  /** Уже подставленный HTML. Когда null — показываем спиннер. */
  injectedHtml: string | null;
  loading: boolean;
  loadError: boolean;
  onClose: () => void;
}

export function GuarantorDocViewerModal({
  title,
  injectedHtml,
  loading,
  loadError,
  onClose,
}: GuarantorDocViewerModalProps) {
  const tCommon = useTranslations("common.actions");
  const tShared = useTranslations("clientGuarantor.docViewer");

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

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
            aria-label={tCommon("close")}
          >
            <X size={20} strokeWidth={1.8} aria-hidden />
          </button>
        </header>

        <div className={styles.body}>
          {loading ? (
            <div className={styles.state}>
              <span className={styles.spinner} aria-hidden />
              <span>{tShared("loading")}</span>
            </div>
          ) : loadError ? (
            <div className={`${styles.state} ${styles.stateError}`}>
              {tShared("loadError")}
            </div>
          ) : injectedHtml ? (
            <iframe
              className={styles.docIframe}
              title={title}
              srcDoc={injectedHtml}
              sandbox="allow-same-origin"
            />
          ) : null}
        </div>

        <footer className={styles.footer}>
          <button type="button" className={styles.ctaBtn} onClick={onClose}>
            {tShared("close")}
          </button>
        </footer>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
