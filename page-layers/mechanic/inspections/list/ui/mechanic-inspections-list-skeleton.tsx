"use client";

import React from "react";
import styles from "./mechanic-inspections-list-skeleton.module.scss";

interface MechanicInspectionsListSkeletonProps {
  busyLabel: string;
  withHero?: boolean;
  withMonthPicker?: boolean;
  inspectionsCount?: number;
}

export function MechanicInspectionsListSkeleton({
  busyLabel,
  withHero = true,
  withMonthPicker = true,
  inspectionsCount = 3,
}: MechanicInspectionsListSkeletonProps) {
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

      <div className={styles.filtersSection}>
        <div className={styles.filterList}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={`${styles.filterChip} ${styles.bone}`} />
          ))}
        </div>
      </div>

      <div className={styles.inspectionsSection}>
        <div className={`${styles.inspectionsTitle} ${styles.bone}`} />
        <div className={styles.inspectionsList}>
          {Array.from({ length: inspectionsCount }).map((_, i) => (
            <InspectionCardSkeleton key={i} />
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

function InspectionCardSkeleton() {
  return (
    <div className={styles.inspectionCard}>
      <div className={`${styles.inspectionPhoto} ${styles.bone}`} />
      <div className={styles.inspectionBody}>
        <div className={styles.inspectionHeadRow}>
          <div className={`${styles.inspectionCarName} ${styles.bone}`} />
          <div className={`${styles.inspectionStatus} ${styles.bone}`} />
        </div>
        <div className={`${styles.inspectionPlate} ${styles.bone}`} />
        <div className={`${styles.inspectionDate} ${styles.bone}`} />
        <div className={styles.inspectionMetaRow}>
          <div className={`${styles.inspectionMetaChip} ${styles.bone}`} />
          <div
            className={`${styles.inspectionMetaChip} ${styles.inspectionMetaChipWide} ${styles.bone}`}
          />
        </div>
      </div>
    </div>
  );
}
