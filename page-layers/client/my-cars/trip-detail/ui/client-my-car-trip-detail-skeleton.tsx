"use client";

import React from "react";
import styles from "./client-my-car-trip-detail-skeleton.module.scss";

interface ClientMyCarTripDetailSkeletonProps {
  busyLabel: string;
}

/**
 * Скелетон страницы «Поездка по моему авто» (`/client/my-cars/[carId]/[tripId]`).
 *
 * Зеркалит структуру `ClientTripDetailPage` из `my-cars/trip-detail`:
 *   – TripVehicleHeader (фото 16:10 + название + плита)
 *   – TripMapPreview (canvas 4:3)
 *   – TripTimeline (карточка с двумя точками)
 *   – TripRouteSummary (карточка со строками)
 *   – TripInfoCard (карточка со строками)
 *   – TripActionHistory (карточка со строками)
 *   – 3× TripPhotoSection (фото-блок 16:11)
 */
export function ClientMyCarTripDetailSkeleton({
  busyLabel,
}: ClientMyCarTripDetailSkeletonProps) {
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
      <CardWithRows rowCount={4} />
      <CardWithRows rowCount={5} />
      <CardWithRows rowCount={3} />
      <PhotoSkeleton />
      <PhotoSkeleton />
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

function CardWithRows({ rowCount }: { rowCount: number }) {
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
