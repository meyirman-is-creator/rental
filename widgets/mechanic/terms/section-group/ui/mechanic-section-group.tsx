"use client";

import React, { type ReactNode } from "react";
import styles from "./mechanic-section-group.module.scss";

interface MechanicTermsSectionGroupProps {
  label: string;
  children: ReactNode;
}

export function MechanicTermsSectionGroup({
  label,
  children,
}: MechanicTermsSectionGroupProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.label}>{label}</div>
      <div className={styles.card}>{children}</div>
    </div>
  );
}
