"use client";

import React from "react";
import styles from "./car-list.module.scss";

export function CarListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className={styles.list} aria-busy="true" aria-live="polite">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${styles.card} ${styles.cardSkeleton}`}>
          <div className={`${styles.cardPhoto} ${styles.skeletonBlock}`} />
          <div className={styles.cardBottom}>
            <div className={styles.cardBottomLeft}>
              <div
                className={styles.skeletonLine}
                style={{ width: "55%", height: 18 }}
              />
              <div
                className={styles.skeletonLine}
                style={{ width: "30%", height: 14 }}
              />
            </div>
            <div
              className={styles.skeletonLine}
              style={{ width: 64, height: 14 }}
            />
          </div>
          <div className={styles.prices}>
            <div
              className={styles.skeletonLine}
              style={{ width: "100%", height: 28 }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
