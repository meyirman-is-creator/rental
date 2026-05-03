"use client";

import React from "react";
import styles from "./client-my-car-detail-skeleton.module.scss";

interface ClientMyCarDetailSkeletonProps {
  busyLabel: string;
  /** Скелетон для VehicleHeader. По умолчанию показывается. */
  withVehicle?: boolean;
  /** Скелетон для месячного пикера. По умолчанию показывается. */
  withMonthPicker?: boolean;
  /** Сколько trip-карточек имитировать. */
  tripsCount?: number;
}

/**
 * Скелетон страницы «Моё авто».
 *
 * Зеркалит структуру `ClientMyCarDetailPage`:
 *   – VehicleHeader (фото 16:10 + название + плита)
 *   – MonthPicker (горизонтальные chip-ы)
 *   – StatsCard (несколько строк со значениями)
 *   – TripsList (карточки с фото + название + meta)
 */
export function ClientMyCarDetailSkeleton({
  busyLabel,
  withVehicle = true,
  withMonthPicker = true,
  tripsCount = 3,
}: ClientMyCarDetailSkeletonProps) {
  return (
    <div
      className={styles.scroll}
      aria-busy="true"
      role="status"
      aria-label={busyLabel}
    >
      {withVehicle && <VehicleHeaderSkeleton />}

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

      <StatsCardSkeleton />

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

function VehicleHeaderSkeleton() {
  return (
    <div className={styles.vehicleHeader}>
      <div className={`${styles.vehiclePhoto} ${styles.bone}`} />
      <div className={styles.vehicleBottom}>
        <div className={`${styles.vehicleName} ${styles.bone}`} />
        <div className={`${styles.vehiclePlate} ${styles.bone}`} />
      </div>
    </div>
  );
}

function StatsCardSkeleton() {
  return (
    <div className={styles.statsCard}>
      <StatsRow />
      <StatsRow />
      <StatsRow />
      <div className={styles.statsTotalRow}>
        <div className={`${styles.statsTotalLabel} ${styles.bone}`} />
        <div className={`${styles.statsTotalValue} ${styles.bone}`} />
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

function TripCardSkeleton() {
  return (
    <div className={styles.tripCard}>
      <div className={`${styles.tripPhoto} ${styles.bone}`} />
      <div className={styles.tripBody}>
        <div className={styles.tripHeadRow}>
          <div className={`${styles.tripCarName} ${styles.bone}`} />
          <div className={`${styles.tripPrice} ${styles.bone}`} />
        </div>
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
