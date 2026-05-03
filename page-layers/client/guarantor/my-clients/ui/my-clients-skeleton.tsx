"use client";

import React from "react";
import styles from "./my-clients-skeleton.module.scss";

interface MyClientsSkeletonProps {
  busyLabel: string;
}

/**
 * Скелетон страницы «За кого я отвечаю».
 *
 * Повторяет структуру:
 *   – тёмная hero-карточка `GuarantorHero`
 *   – секция «За кого я отвечаю» (заголовок + 3 PersonCard)
 */
export function MyClientsSkeleton({ busyLabel }: MyClientsSkeletonProps) {
  return (
    <div
      className={styles.scroll}
      aria-busy="true"
      role="status"
      aria-label={busyLabel}
    >
      <section className={styles.heroSection}>
        <HeroSkeleton />
      </section>

      <section className={styles.section}>
        <SectionHeaderSkeleton />
        <div className={styles.cardList}>
          <PersonCardSkeleton withSignCta />
          <PersonCardSkeleton />
          <PersonCardSkeleton />
        </div>
      </section>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <div className={styles.heroCard}>
      <div className={styles.heroGlow} aria-hidden />
      <div className={`${styles.heroIcon} ${styles.boneDark}`} />
      <div className={styles.heroBody}>
        <div className={`${styles.heroEyebrow} ${styles.boneDark}`} />
        <div className={`${styles.heroPrimary} ${styles.boneDark}`} />
        <div className={`${styles.heroSecondary} ${styles.boneDark}`} />
      </div>
    </div>
  );
}

function SectionHeaderSkeleton() {
  return (
    <div className={styles.sectionHeader}>
      <div className={`${styles.sectionEyebrow} ${styles.bone}`} />
      <div className={`${styles.sectionHint} ${styles.bone}`} />
    </div>
  );
}

interface PersonCardSkeletonProps {
  withSignCta?: boolean;
}

function PersonCardSkeleton({ withSignCta }: PersonCardSkeletonProps) {
  return (
    <div className={styles.personCard}>
      <div className={styles.cardHead}>
        <div className={`${styles.avatar} ${styles.bone}`} />
        <div className={styles.headBody}>
          <div className={`${styles.headName} ${styles.bone}`} />
          <div className={`${styles.headMetaSm} ${styles.bone}`} />
          <div className={`${styles.headMetaSm} ${styles.bone}`} />
        </div>
      </div>
      <div className={styles.chips}>
        <div className={`${styles.chip} ${styles.bone}`} />
        <div className={`${styles.chip} ${styles.chipWide} ${styles.bone}`} />
        <div className={`${styles.chip} ${styles.chipWider} ${styles.bone}`} />
      </div>
      {withSignCta && (
        <div className={`${styles.signCta} ${styles.boneDark}`} />
      )}
    </div>
  );
}
