"use client";

import React from "react";
import styles from "./section-header.module.scss";

interface SectionHeaderProps {
  eyebrow: string;
  hint: string;
  count: number;
}

export function SectionHeader({ eyebrow, hint, count }: SectionHeaderProps) {
  return (
    <div className={styles.row}>
      <div>
        <div className={styles.eyebrow}>{eyebrow}</div>
        <div className={styles.hint}>
          {hint} <strong className={styles.count}>{count}</strong>
        </div>
      </div>
    </div>
  );
}
