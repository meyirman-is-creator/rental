"use client";

import styles from "./photo-step-skeleton.module.scss";

interface PhotoStepSkeletonProps {
  /** Показывать ли selfie-иллюстрацию (квадрат-плейсхолдер 240×240). */
  withIllustration?: boolean;
  /** Сколько ячеек в гриде. По умолчанию 6 — типичный need для exterior. */
  cells?: number;
  /** Показать ли «Переснять селфи» (ссылка под гридом). */
  withReshootLink?: boolean;
}

// Скелетон под `PhotoStep`. Дублирует вертикальный порядок реального
// контента (header → illustration → grid → CTA → reshoot-link),
// чтобы при подмене не дёргался layout. Цвета — токены темы, dark
// override — в SCSS.
export function PhotoStepSkeleton({
  withIllustration = false,
  cells = 6,
  withReshootLink = false,
}: PhotoStepSkeletonProps) {
  return (
    <div className={styles.body}>
      <header className={styles.header}>
        <div className={`${styles.bone} ${styles.title}`} />
        <div className={`${styles.bone} ${styles.desc}`} />
        <div className={`${styles.bone} ${styles.descShort}`} />
      </header>

      {withIllustration ? (
        <div className={styles.illustration}>
          <div className={`${styles.bone} ${styles.illustrationImg}`} />
        </div>
      ) : null}

      <div className={styles.gridWrap}>
        <div className={styles.grid}>
          {Array.from({ length: cells }).map((_, i) => (
            <div key={i} className={`${styles.bone} ${styles.cell}`} />
          ))}
        </div>
        <div className={`${styles.bone} ${styles.cta}`} />
      </div>

      {withReshootLink ? (
        <div className={`${styles.bone} ${styles.reshoot}`} />
      ) : null}
    </div>
  );
}
