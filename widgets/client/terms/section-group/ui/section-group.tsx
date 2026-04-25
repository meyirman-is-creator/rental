"use client";

import React, { type ReactNode } from "react";
import styles from "./section-group.module.scss";

export function TermsSectionGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.wrap}>
      <div className={styles.label}>{label}</div>
      <div className={styles.card}>{children}</div>
    </div>
  );
}
