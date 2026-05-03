"use client";

import React from "react";
import styles from "./client-notifications-skeleton.module.scss";

interface ClientNotificationsSkeletonProps {
  busyLabel: string;
}

/**
 * Скелетон страницы «Уведомления».
 *
 * Зеркалит структуру `ClientNotificationsPage`:
 *   – заголовок дня (метка «Сегодня · N»)
 *   – группы карточек NotificationCard (иконка + контент + время + amount-чип)
 * Табы сверху рендерятся реальным компонентом `NotificationsTabs`,
 * скелетон отвечает только за содержимое scroll-области.
 */
export function ClientNotificationsSkeleton({
  busyLabel,
}: ClientNotificationsSkeletonProps) {
  return (
    <div
      className={styles.list}
      aria-busy="true"
      role="status"
      aria-label={busyLabel}
    >
      <DaySection cardsCount={3} />
      <DaySection cardsCount={2} />
    </div>
  );
}

function DaySection({ cardsCount }: { cardsCount: number }) {
  return (
    <section className={styles.day}>
      <div className={styles.dayHeader}>
        <div className={`${styles.dayLabel} ${styles.bone}`} />
        <div className={`${styles.dayCount} ${styles.bone}`} />
      </div>
      <div className={styles.cards}>
        {Array.from({ length: cardsCount }).map((_, i) => (
          <NotificationCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

function NotificationCardSkeleton() {
  return (
    <div className={styles.card}>
      <div className={`${styles.icon} ${styles.bone}`} />
      <div className={styles.body}>
        <div className={`${styles.title} ${styles.bone}`} />
        <div className={`${styles.subtitle} ${styles.bone}`} />
        <div className={styles.metaRow}>
          <div className={`${styles.amountChip} ${styles.bone}`} />
        </div>
      </div>
      <div className={styles.timeCol}>
        <div className={`${styles.time} ${styles.bone}`} />
        <div className={`${styles.dot} ${styles.boneAccent}`} />
      </div>
    </div>
  );
}
