"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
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
        <div
          className={styles.skeleton}
          role="status"
          aria-busy
          aria-live="polite"
        >
          <span className={`${styles.bone} ${styles.boneTitle}`} />
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className={`${styles.bone} ${styles.boneLine} ${
                i % 4 === 3 ? styles.boneShort : ""
              }`}
            />
          ))}
          <span className={styles.srOnly}>{t("loading")}</span>
        </div>
      );
    }
    if (error) {
      return (
        <div className={styles.errorBlock}>
          <p className={styles.errorText}>{t("error")}</p>
          <button
            type="button"
            className={styles.retryBtn}
            onClick={reload}
          >
            {t("retry")}
          </button>
        </div>
      );
    }
    return (
      <div
        className={styles.docContent}
        dangerouslySetInnerHTML={{ __html: html ?? "" }}
      />
    );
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
          <h2 className={styles.title}>{title}</h2>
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
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
