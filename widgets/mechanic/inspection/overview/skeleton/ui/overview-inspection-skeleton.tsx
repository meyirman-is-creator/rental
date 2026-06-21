"use client";

import styles from "./overview-inspection-skeleton.module.scss";

// Скелетон под `OverviewInspectionPage` — повторяет вертикальный порядок
// блоков (photo-slider → info-header → 2ГИС → last-renter → две фото-
// полосы) с тонко подобранными размерами «костей». Цвета — через
// CSS-переменные темы, есть отдельный override для dark.
export function OverviewInspectionSkeleton() {
  return (
    <div className={styles.skeleton}>
      {/* Hero-фото */}
      <div className={`${styles.bone} ${styles.hero}`} />

      {/* Карточка инфо: имя/номер/чип/мета */}
      <div className={styles.infoCard}>
        <div className={styles.infoTopRow}>
          <div className={`${styles.bone} ${styles.name}`} />
          <div className={`${styles.bone} ${styles.plate}`} />
        </div>
        <div className={`${styles.bone} ${styles.chip}`} />
        <div className={styles.metaRow}>
          <div className={`${styles.bone} ${styles.metaItem}`} />
          <div className={`${styles.bone} ${styles.metaItem}`} />
        </div>
      </div>

      {/* 2ГИС */}
      <div className={styles.twoGisWrap}>
        <div className={`${styles.bone} ${styles.twoGis}`} />
      </div>

      {/* Last renter review */}
      <div className={styles.renterCard}>
        <div className={`${styles.bone} ${styles.sectionTitle}`} />
        <div className={styles.renterHead}>
          <div className={`${styles.bone} ${styles.avatar}`} />
          <div className={styles.renterInfo}>
            <div className={`${styles.bone} ${styles.renterName}`} />
            <div className={`${styles.bone} ${styles.renterMeta}`} />
            <div className={`${styles.bone} ${styles.renterMeta}`} />
          </div>
        </div>
        <div className={styles.starsRow}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={`${styles.bone} ${styles.star}`} />
          ))}
        </div>
        <div className={`${styles.bone} ${styles.review}`} />
      </div>

      {/* Фото-полоса до/после × 2 */}
      {[0, 1].map((row) => (
        <div key={row} className={styles.stripBlock}>
          <div className={`${styles.bone} ${styles.sectionTitle}`} />
          <div className={styles.stripScroll}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`${styles.bone} ${styles.stripThumb}`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
