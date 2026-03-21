"use client";

import React, { useCallback } from "react";
import { MdContentCopy } from "react-icons/md";
import styles from "./user-info-card.module.scss";

interface UserInfoCardRow {
  label: string;
  value: string;
  small?: boolean;
}

interface UserInfoCardProps {
  rows: UserInfoCardRow[];
  copyLabel: string;
}

export function UserInfoCard({ rows, copyLabel }: UserInfoCardProps) {
  const copyToClipboard = useCallback((text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).catch(() => {});
  }, []);

  return (
    <div className={styles.card}>
      {rows.map((row, i) => (
        <div key={i} className={styles.cardRow}>
          <div className={styles.cardLabelRow}>
            <span className={styles.cardLabel}>{row.label}</span>
            <button
              type="button"
              className={styles.cardCopyBtn}
              onClick={() => copyToClipboard(row.value)}
              aria-label={copyLabel}
              disabled={!row.value}
            >
              <MdContentCopy size={18} />
            </button>
          </div>
          <span className={row.small ? styles.cardValueSmall : styles.cardValue}>
            {row.value || "—"}
          </span>
        </div>
      ))}
    </div>
  );
}
