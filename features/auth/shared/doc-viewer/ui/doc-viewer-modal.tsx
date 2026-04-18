"use client";

import React, { useEffect, useMemo, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { useTranslations } from "next-intl";
import { useMobileAndWebView } from "@/shared/hooks/useMobileAndWebView";
import { enhanceHtmlForMobile } from "@/features/auth/shared/contract-inject/inject-contract-data";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./doc-viewer-modal.module.scss";

export interface DocViewerModalProps {
  url: string;
  title: string;
  onClose: () => void;
  /** Pre-built HTML to render directly (bypasses iframe). Used for injected contracts. */
  injectedHtml?: string | null;
  loading?: boolean;
  loadError?: boolean;
  children?: ReactNode;
}

export function DocViewerModal({
  url,
  title,
  onClose,
  injectedHtml,
  loading = false,
  loadError = false,
  children,
}: DocViewerModalProps) {
  const tCommon = useTranslations("common.actions");
  const { isMobile, isWebView } = useMobileAndWebView();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const useDirectHtml = Boolean(injectedHtml) && (isMobile || isWebView);

  const enhancedHtml = useMemo(
    () => (injectedHtml ? enhanceHtmlForMobile(injectedHtml) : ""),
    [injectedHtml]
  );

  const bodyContent = (() => {
    if (loading) {
      return (
        <div className={styles.loading}>
          <span>Загрузка…</span>
        </div>
      );
    }
    if (loadError) {
      return (
        <div className={styles.loadError}>
          <span>Ошибка загрузки документа</span>
        </div>
      );
    }
    if (children) {
      return children;
    }
    if (useDirectHtml && injectedHtml) {
      return (
        <div
          className={styles.docContent}
          dangerouslySetInnerHTML={{ __html: enhancedHtml }}
        />
      );
    }
    if (injectedHtml) {
      return (
        <iframe
          srcDoc={injectedHtml}
          title={title}
          className={styles.iframe}
        />
      );
    }
    return (
      <iframe
        src={getImageUrl(url) ?? url}
        title={title}
        className={styles.iframe}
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
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={tCommon("close")}
          >
            <MdClose size={24} aria-hidden />
          </button>
        </div>
        <div className={styles.body}>{bodyContent}</div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
