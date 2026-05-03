"use client";

import React, { useCallback, useState } from "react";
import { MdCheck, MdContentCopy } from "react-icons/md";
import styles from "./guarantor-info-card.module.scss";

export interface GuarantorInfoRow {
  label: string;
  value: string;
  /** Длинные значения (UUID, sid, подпись) — мелкий моноширинный шрифт. */
  monospace?: boolean;
}

interface GuarantorInfoCardProps {
  title?: string;
  rows: GuarantorInfoRow[];
  copyLabel: string;
}

export function GuarantorInfoCard({
  title,
  rows,
  copyLabel,
}: GuarantorInfoCardProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = useCallback((value: string, index: number) => {
    if (!value) return;
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopiedIndex(index);
        window.setTimeout(() => {
          setCopiedIndex((prev) => (prev === index ? null : prev));
        }, 1400);
      })
      .catch(() => {});
  }, []);

  return (
    <section className={styles.card} aria-label={title}>
      {title && <h3 className={styles.title}>{title}</h3>}
      <div className={styles.rows}>
        {rows.map((row, index) => (
          <div key={`${row.label}-${index}`} className={styles.row}>
            <div className={styles.labelLine}>
              <span className={styles.label}>{row.label}</span>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={() => handleCopy(row.value, index)}
                aria-label={copyLabel}
                disabled={!row.value}
              >
                {copiedIndex === index ? (
                  <MdCheck size={16} aria-hidden />
                ) : (
                  <MdContentCopy size={16} aria-hidden />
                )}
              </button>
            </div>
            <span
              className={
                row.monospace ? styles.valueMonospace : styles.value
              }
            >
              {row.value || "—"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
