"use client";

import React from "react";
import styles from "@/page-layers/client/my-cars/list/ui/client-my-cars-page.module.scss";

export function MyCarsBottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className={styles.sheetBackdrop} onClick={onClose}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.sheetHandle} />
        <h2 className={styles.sheetTitle}>{title}</h2>
        {subtitle && <p className={styles.sheetSubtitle}>{subtitle}</p>}
        <div className={styles.sheetBody}>{children}</div>
      </div>
    </div>
  );
}
