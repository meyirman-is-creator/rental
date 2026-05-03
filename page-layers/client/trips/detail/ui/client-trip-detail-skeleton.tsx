"use client";

import React from "react";
import styles from "./client-trip-detail-skeleton.module.scss";

interface ClientTripDetailSkeletonProps {
  busyLabel: string;
}

/**
 * Скелетон страницы «Детали поездки».
 *
 * Зеркалит структуру `ClientTripDetailPage`:
 *   – VehicleHeader (большое фото 16:10 + название + плита-номер)
 *   – MapPreview (карточка с областью карты 4:3)
 *   – Timeline (карточка с двумя точками + текст)
 *   – RouteSummary, InfoCard, PricingBreakdown, FuelMileage, Wallet, Review,
 *     Actions, PhotoSection — каждая со своим заголовком-меткой и карточкой.
 */
export function ClientTripDetailSkeleton({
  busyLabel,
}: ClientTripDetailSkeletonProps) {
  return (
    <div
      className={styles.scroll}
      aria-busy="true"
      role="status"
      aria-label={busyLabel}
    >
      <VehicleHeaderSkeleton />
      <MapSkeleton />
      <TimelineSkeleton />
      <CardWithRows rowCount={4} hasTotal />
      <CardWithRows rowCount={5} />
      <CardWithRows rowCount={4} hasTotal />
      <CardWithRows rowCount={3} />
      <PhotoSkeleton />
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

function MapSkeleton() {
  return (
    <div className={styles.mapSection}>
      <div className={`${styles.sectionTitle} ${styles.bone}`} />
      <div className={styles.mapCard}>
        <div className={`${styles.mapCanvas} ${styles.bone}`} />
      </div>
    </div>
  );
}

function TimelineSkeleton() {
  return (
    <div className={styles.timelineSection}>
      <div className={styles.timelineCard}>
        <TimelineItem withLine />
        <TimelineItem />
      </div>
    </div>
  );
}

function TimelineItem({ withLine = false }: { withLine?: boolean }) {
  return (
    <div className={styles.timelineItem}>
      <div className={styles.timelineDotWrap}>
        <div className={`${styles.timelineDot} ${styles.boneSolid}`} />
        {withLine && <span className={styles.timelineLine} aria-hidden />}
      </div>
      <div className={styles.timelineBody}>
        <div className={`${styles.timelineDate} ${styles.bone}`} />
        <div className={`${styles.timelineLocation} ${styles.bone}`} />
      </div>
    </div>
  );
}

function CardWithRows({
  rowCount,
  hasTotal = false,
}: {
  rowCount: number;
  hasTotal?: boolean;
}) {
  return (
    <div className={styles.cardSection}>
      <div className={`${styles.sectionTitle} ${styles.bone}`} />
      <div className={styles.card}>
        {Array.from({ length: rowCount }).map((_, i) => (
          <div key={i} className={styles.row}>
            <div className={`${styles.rowLabel} ${styles.bone}`} />
            <div className={`${styles.rowValue} ${styles.bone}`} />
          </div>
        ))}
        {hasTotal && (
          <div className={styles.totalRow}>
            <div className={`${styles.totalLabel} ${styles.bone}`} />
            <div className={`${styles.totalValue} ${styles.bone}`} />
          </div>
        )}
      </div>
    </div>
  );
}

function PhotoSkeleton() {
  return (
    <div className={styles.photoSection}>
      <div className={`${styles.photoTitle} ${styles.bone}`} />
      <div className={`${styles.photoCard} ${styles.bone}`} />
    </div>
  );
}
