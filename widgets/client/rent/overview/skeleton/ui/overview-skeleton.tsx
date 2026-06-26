import styles from "./overview-skeleton.module.scss";

// Скелет overview /client/rent/{id}. Имитирует структуру:
//   hero-фото 320px → carInfoHeader (overlay) → tariffCard → 2gis → footer
export function OverviewSkeleton() {
  return (
    <div className={styles.wrap}>
      <div className={styles.hero} />
      <div className={styles.header}>
        <div className={styles.line} style={{ width: "55%" }} />
        <div className={styles.line} style={{ width: "30%" }} />
        <div className={styles.line} style={{ width: "40%" }} />
      </div>
      <div className={styles.card} />
      <div className={styles.row} />
    </div>
  );
}
