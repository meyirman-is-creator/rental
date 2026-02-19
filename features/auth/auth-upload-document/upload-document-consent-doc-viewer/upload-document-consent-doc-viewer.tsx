"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { useTranslations } from "next-intl";
import styles from "./upload-document-consent-doc-viewer.module.scss";

const CONSENT_DOC_URL = "/docs/html/consent_to_the_processing_of_personaldata.html";

export function UploadDocumentConsentDocViewer({
  title,
  onClose,
  url = CONSENT_DOC_URL,
}: {
  title: string;
  onClose: () => void;
  url?: string;
}) {
  const tCommon = useTranslations("common.actions");

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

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
        <div className={styles.body}>
          <iframe src={url} title={title} className={styles.iframe} />
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
