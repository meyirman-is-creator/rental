"use client";

import React from "react";
import styles from "./client-my-cars-skeleton.module.scss";

interface ClientMyCarsSkeletonProps {
  busyLabel: string;
  /** Сколько карточек авто имитировать. */
  cardsCount?: number;
}

/**
 * Скелетон страницы «Мои авто».
 *
 * Зеркалит структуру `ClientMyCarsPage`:
 *   – верхний фильтр-бар (несколько pill-ов)
 *   – AvailabilityInfoCard (карточка с иконкой + текстом + легендой)
 *   – строка-счётчик «N авто»
 *   – список карточек авто (фото 16:10 + название + плита + строка цен)
 */
export function ClientMyCarsSkeleton({
  busyLabel,
  cardsCount = 3,
}: ClientMyCarsSkeletonProps) {
  return (
    <div
      className={styles.root}
      aria-busy="true"
      role="status"
      aria-label={busyLabel}
    >
      <div className={styles.filterBar}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`${styles.filterPill} ${styles.bone}`} />
        ))}
      </div>

      <div className={styles.scroll}>
        <InfoCardSkeleton />
        <div className={`${styles.carCount} ${styles.bone}`} />
        <div className={styles.list}>
          {Array.from({ length: cardsCount }).map((_, i) => (
            <CarCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function InfoCardSkeleton() {
  return (
    <div className={styles.infoCard}>
      <div className={`${styles.infoIcon} ${styles.bone}`} />
      <div className={styles.infoBody}>
        <div className={`${styles.infoTitle} ${styles.bone}`} />
        <div className={`${styles.infoDescription} ${styles.bone}`} />
        <div className={styles.infoLegend}>
          <div className={`${styles.infoLegendItem} ${styles.bone}`} />
          <div className={`${styles.infoLegendItem} ${styles.bone}`} />
        </div>
      </div>
    </div>
  );
}

function CarCardSkeleton() {
  return (
    <div className={styles.card}>
      <div className={`${styles.cardPhoto} ${styles.bone}`} />
      <div className={styles.cardBottom}>
        <div className={styles.cardBottomLeft}>
          <div className={`${styles.cardName} ${styles.bone}`} />
          <div className={styles.cardMeta}>
            <div className={`${styles.cardMetaChip} ${styles.bone}`} />
            <div className={`${styles.cardMetaChip} ${styles.bone}`} />
          </div>
        </div>
        <div className={`${styles.cardPlate} ${styles.bone}`} />
      </div>
      <div className={styles.cardPrices}>
        <PriceItem />
        <span className={styles.cardPriceDivider} aria-hidden />
        <PriceItem />
        <span className={styles.cardPriceDivider} aria-hidden />
        <PriceItem />
      </div>
    </div>
  );
}

function PriceItem() {
  return (
    <div className={styles.cardPriceItem}>
      <div className={`${styles.cardPriceLabel} ${styles.bone}`} />
      <div className={`${styles.cardPriceValue} ${styles.bone}`} />
    </div>
  );
}
