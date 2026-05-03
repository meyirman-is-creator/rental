"use client";

import React from "react";
import styles from "./client-trips-list-skeleton.module.scss";

interface ClientTripsListSkeletonProps {
  busyLabel: string;
  /** Скелетон для hero (заголовок + подзаголовок). По умолчанию показывается. */
  withHero?: boolean;
  /** Скелетон для блока месячного пикера. По умолчанию показывается. */
  withMonthPicker?: boolean;
  /** Сколько карточек поездок имитировать. */
  tripsCount?: number;
}

/**
 * Скелетон страницы «Мои поездки».
 *
 * Зеркалит структуру `ClientTripsPage`:
 *   – hero (белая карточка с заголовком и подзаголовком)
 *   – TripsMonthPicker (горизонтальный ряд chip-ов)
 *   – TripsMonthStats (карточка со строками + строкой total)
 *   – ClientTripsList (карточки фото + название + meta)
 */
export function ClientTripsListSkeleton({
  busyLabel,
  withHero = true,
  withMonthPicker = true,
  tripsCount = 3,
}: ClientTripsListSkeletonProps) {
  return (
    <div
      className={styles.scroll}
      aria-busy="true"
      role="status"
      aria-label={busyLabel}
    >
      {withHero && (
        <div className={styles.hero}>
          <div className={`${styles.heroTitle} ${styles.bone}`} />
          <div className={`${styles.heroSubtitle} ${styles.bone}`} />
        </div>
      )}

      {withMonthPicker && (
        <div className={styles.monthSection}>
          <div className={`${styles.monthLabel} ${styles.bone}`} />
          <div className={styles.monthList}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={styles.monthChip}>
                <div className={`${styles.monthChipTitle} ${styles.bone}`} />
                <div className={`${styles.monthChipYear} ${styles.bone}`} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.statsCard}>
        <StatsRow />
        <StatsRow />
        <StatsRow />
        <StatsTotal />
      </div>

      <div className={styles.tripsSection}>
        <div className={`${styles.tripsTitle} ${styles.bone}`} />
        <div className={styles.tripsList}>
          {Array.from({ length: tripsCount }).map((_, i) => (
            <TripCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatsRow() {
  return (
    <div className={styles.statsRow}>
      <div className={`${styles.statsLabel} ${styles.bone}`} />
      <div className={`${styles.statsValue} ${styles.bone}`} />
    </div>
  );
}

function StatsTotal() {
  return (
    <div className={styles.statsTotalRow}>
      <div className={`${styles.statsTotalLabel} ${styles.bone}`} />
      <div className={`${styles.statsTotalValue} ${styles.bone}`} />
    </div>
  );
}

function TripCardSkeleton() {
  return (
    <div className={styles.tripCard}>
      <div className={`${styles.tripPhoto} ${styles.bone}`} />
      <div className={styles.tripBody}>
        <div className={styles.tripHeadRow}>
          <div className={`${styles.tripCarName} ${styles.bone}`} />
          <div className={`${styles.tripPrice} ${styles.bone}`} />
        </div>
        <div className={`${styles.tripPlate} ${styles.bone}`} />
        <div className={`${styles.tripDate} ${styles.bone}`} />
        <div className={styles.tripMetaRow}>
          <div className={`${styles.tripMetaChip} ${styles.bone}`} />
          <div
            className={`${styles.tripMetaChip} ${styles.tripMetaChipWide} ${styles.bone}`}
          />
        </div>
      </div>
    </div>
  );
}
