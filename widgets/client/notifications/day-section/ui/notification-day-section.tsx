"use client";

import React, { type ReactNode } from "react";
import styles from "./notification-day-section.module.scss";

interface NotificationDaySectionProps {
  dateLabel: string;
  count: number;
  children: ReactNode;
}

export function NotificationDaySection({
  dateLabel,
  count,
  children,
}: NotificationDaySectionProps) {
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
