"use client";

import React from "react";
import styles from "./my-guarantors-skeleton.module.scss";

interface MyGuarantorsSkeletonProps {
  busyLabel: string;
  /** Показывать ли блок «исходящих приглашений» — соответствует флагу `pendingItems.length > 0`. */
  withPending?: boolean;
}

/**
 * Скелетон страницы «Мои гаранты».
 *
 * Зеркалит структуру `MyGuarantorsPage`:
 *   – тёмная hero-карточка `GuarantorHero`
 *   – опциональная секция «Отправленные приглашения» (PendingInviteCard)
 *   – основная секция «Мои гаранты» (PersonCard без sign-CTA)
 *   – зарезервированное место под нижнюю sticky-кнопку «Добавить гаранта»
 */
export function MyGuarantorsSkeleton({
  busyLabel,
  withPending = true,
}: MyGuarantorsSkeletonProps) {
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

      {withPending && (
        <section className={styles.section}>
          <SectionHeaderSkeleton />
          <div className={styles.cardList}>
            <PendingInviteSkeleton />
          </div>
        </section>
      )}

      <section className={styles.section}>
        <SectionHeaderSkeleton />
        <div className={styles.cardList}>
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

function PersonCardSkeleton() {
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
    </div>
  );
}

function PendingInviteSkeleton() {
  return (
    <div className={styles.pendingCard}>
      <div className={`${styles.statusPill} ${styles.bone}`} />
      <div className={styles.cardHead}>
        <div className={`${styles.avatar} ${styles.bone}`} />
        <div className={styles.headBody}>
          <div className={`${styles.headName} ${styles.bone}`} />
          <div className={`${styles.headMetaSm} ${styles.bone}`} />
        </div>
      </div>
      <div className={styles.metaRow}>
        <div className={`${styles.chip} ${styles.bone}`} />
      </div>
      <div className={`${styles.remindBtn} ${styles.bone}`} />
    </div>
  );
}
