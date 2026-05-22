"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { useTranslations } from "next-intl";
import styles from "@/page-layers/client/vehicles/map/ui/client-map-page.module.scss";

export function ClientMapViewContract({
  url,
  title,
  onClose,
}: {
  url: string;
  title: string;
  onClose: () => void;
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
      className={styles.contractViewerOverlay}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={styles.contractViewerPanel}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.contractViewerHeader}>
          <h2 className={styles.contractViewerTitle}>{title}</h2>
          <button
            type="button"
            className={styles.contractViewerClose}
            onClick={onClose}
            aria-label={tCommon("close")}
          >
            <MdClose size={24} aria-hidden />
          </button>
        </div>
        <div className={styles.contractViewerBody}>
          <iframe
            src={url}
            title={title}
            className={styles.contractViewerIframe}
          />
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
