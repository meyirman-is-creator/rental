"use client";

import React, { type ReactNode } from "react";
import styles from "./mechanic-notification-day-section.module.scss";

interface MechanicNotificationDaySectionProps {
  dateLabel: string;
  count: number;
  children: ReactNode;
}

export function MechanicNotificationDaySection({
  dateLabel,
  count,
  children,
}: MechanicNotificationDaySectionProps) {
  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <span className={styles.label}>{dateLabel}</span>
        <span className={styles.line} aria-hidden />
        <span className={styles.count}>{count}</span>
      </header>
      <div className={styles.items}>{children}</div>
    </section>
  );
}
