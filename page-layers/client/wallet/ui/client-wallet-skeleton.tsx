"use client";

import React from "react";

import styles from "./client-wallet-skeleton.module.scss";

interface SkeletonAriaProps {
  /** Подпись для screen reader (например «Загрузка…»). */
  busyLabel: string;
}

/** Скелетон тёмной карточки баланса (основной + бонус + примечание). */
export function WalletHeroSkeleton({ busyLabel }: SkeletonAriaProps) {
  return (
    <div
      className={styles.heroCard}
      aria-busy="true"
      aria-label={busyLabel}
      role="status"
    >
      <div className={styles.heroGlow} aria-hidden />
      <div className={styles.heroRow}>
        <div className={`${styles.heroIcon} ${styles.boneDark}`} />
        <div className={`${styles.heroLabel} ${styles.boneDark}`} />
      </div>
      <div className={`${styles.heroAmount} ${styles.boneDark}`} />
      <div className={`${styles.heroHint} ${styles.boneDark}`} />
      <div className={styles.heroDivider} aria-hidden />
      <div className={styles.heroBonusRow}>
        <div className={styles.heroBonusLeft}>
          <div className={`${styles.heroBonusIcon} ${styles.boneDark}`} />
          <div className={`${styles.heroBonusLabel} ${styles.boneDark}`} />
        </div>
        <div className={`${styles.heroBonusAmount} ${styles.boneDark}`} />
      </div>
      <div className={`${styles.heroNote} ${styles.boneDark}`} />
    </div>
  );
}

/** Скелетон блока «Пополнить баланс». */
export function WalletTopupSkeleton() {
  return (
    <div className={styles.panel} aria-hidden>
      <div className={`${styles.panelTitle} ${styles.bone}`} />
      <div className={`${styles.panelSubtitle} ${styles.bone}`} />
      <div className={styles.topupGrid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`${styles.topupCell} ${styles.bone}`} />
        ))}
      </div>
      <div className={`${styles.topupCustom} ${styles.bone}`} />
      <div className={`${styles.topupCta} ${styles.bone}`} />
      <div className={`${styles.topupPay} ${styles.bone}`} />
    </div>
  );
}

/** Скелетон блока промокода. */
export function WalletPromoSkeleton() {
  return (
    <div className={styles.panel} aria-hidden>
      <div className={styles.promoHeader}>
        <div className={`${styles.promoIcon} ${styles.bone}`} />
        <div className={styles.promoText}>
          <div className={`${styles.promoLine1} ${styles.bone}`} />
          <div className={`${styles.promoLine2} ${styles.bone}`} />
        </div>
      </div>
      <div className={`${styles.promoInput} ${styles.bone}`} />
    </div>
  );
}

function TxRowSkeleton() {
  return (
    <div className={styles.txRow}>
      <div className={`${styles.txIcon} ${styles.bone}`} />
      <div className={styles.txBody}>
        <div className={`${styles.txLine1} ${styles.bone}`} />
        <div className={`${styles.txLine2} ${styles.bone}`} />
      </div>
      <div className={`${styles.txAmt} ${styles.bone}`} />
    </div>
  );
}

function DayGroupSkeleton({ rows }: { rows: number }) {
  return (
    <div className={styles.group}>
      <div className={styles.dayHead}>
        <div className={`${styles.dayLabel} ${styles.bone}`} />
        <div className={`${styles.daySum} ${styles.bone}`} />
      </div>
      <div className={styles.listCard}>
        {Array.from({ length: rows }).map((_, i) => (
          <TxRowSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Скелетон секции «История»: заголовок, чипы, две группы по дням. */
export function WalletHistorySkeleton({ busyLabel }: SkeletonAriaProps) {
  return (
    <div aria-busy="true" role="status" aria-label={busyLabel}>
      <div className={styles.historyHead}>
        <div className={`${styles.historyTitle} ${styles.bone}`} />
        <div className={`${styles.historyCount} ${styles.bone}`} />
      </div>
      <div className={styles.chipsRow}>
        <div className={`${styles.chip} ${styles.bone}`} />
        <div className={`${styles.chip} ${styles.chipWide} ${styles.bone}`} />
        <div className={`${styles.chip} ${styles.chipWide} ${styles.bone}`} />
        <div className={`${styles.chip} ${styles.bone}`} />
      </div>
      <DayGroupSkeleton rows={3} />
      <DayGroupSkeleton rows={2} />
    </div>
  );
}
