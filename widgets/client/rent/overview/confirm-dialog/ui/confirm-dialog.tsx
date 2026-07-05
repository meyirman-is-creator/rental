"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./confirm-dialog.module.scss";

interface Props {
  open: boolean;
  title?: string;
  /** Строка либо ReactNode (для сложной вёрстки с бэйджами/списками). */
  description?: React.ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "primary" | "danger";
  busy?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  variant = "primary",
  busy = false,
}: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open || !mounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(e) => {
        e.stopPropagation();
        if (!busy) onCancel();
      }}
      role="presentation"
    >
      <div
        className={styles.dialog}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {title ? <h2 className={styles.title}>{title}</h2> : null}
        {description ? <div className={styles.desc}>{description}</div> : null}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancel}
            onClick={(e) => {
              e.stopPropagation();
              onCancel();
            }}
            disabled={busy}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={
              variant === "danger" ? styles.confirmDanger : styles.confirm
            }
            onClick={(e) => {
              e.stopPropagation();
              onConfirm();
            }}
            disabled={busy}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
