"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./fullscreen-photo.module.scss";

export interface FullscreenPhotoProps {
  open: boolean;
  url: string | null;
  /** Заголовок в шапке оверлея */
  title?: string;
  onClose: () => void;
  closeAriaLabel: string;
}

export function FullscreenPhoto({
  open,
  url,
  title,
  onClose,
  closeAriaLabel,
}: FullscreenPhotoProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open || !url?.trim() || !mounted) return null;

  const src = getImageUrl(url) ?? url;

  const node = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={title || closeAriaLabel}
    >
      <div className={styles.header}>
        <span className={styles.headerSpacer} aria-hidden />
        {title ? (
          <h2 className={styles.title}>{title}</h2>
        ) : (
          <span className={styles.title} aria-hidden />
        )}
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label={closeAriaLabel}
        >
          <MdClose size={26} aria-hidden />
        </button>
      </div>
      <button
        type="button"
        className={styles.body}
        onClick={onClose}
        aria-label={closeAriaLabel}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className={styles.image} draggable={false} />
      </button>
    </div>
  );

  return createPortal(node, document.body);
}
