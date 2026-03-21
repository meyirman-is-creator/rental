"use client";

import React from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import styles from "./guide-modal.module.scss";

interface GuideModalProps {
  title: string;
  steps: string[];
  noteLabel: string;
  noteText: string;
  onClose: () => void;
  closeLabel: string;
}

export function GuideModal({
  title,
  steps,
  noteLabel,
  noteText,
  onClose,
  closeLabel,
}: GuideModalProps) {
  return createPortal(
    <div
      className={styles.modalOverlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <h2 id="guide-modal-title" className={styles.modalTitle}>
            {title}
          </h2>
          <button
            type="button"
            className={styles.modalClose}
            onClick={onClose}
            aria-label={closeLabel}
          >
            <MdClose size={24} />
          </button>
        </div>
        <div className={styles.modalBody}>
          {steps.map((step, index) => (
            <div key={index} className={styles.stepItem}>
              <div className={styles.stepNum}>{index + 1}</div>
              <p className={styles.stepText}>{step}</p>
            </div>
          ))}
          <div className={styles.noteBox}>
            <div className={styles.noteIcon}>!</div>
            <p className={styles.noteText}>
              <strong>{noteLabel}:</strong> {noteText}
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
