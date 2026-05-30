"use client";

import styles from "./mechanic-vehicle-list.module.scss";

export function MechanicVehicleListSkeleton() {
  return (
    <div className={styles.list}>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className={styles.skeletonCard}>
          <div className={styles.skelPhoto} />
          <div className={styles.skelLine} />
          <div className={`${styles.skelLine} ${styles.skelLineShort}`} />
        </div>
      ))}
    </div>
  );
}
