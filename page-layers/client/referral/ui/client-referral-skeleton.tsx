"use client";

import React from "react";
import styles from "./client-referral-skeleton.module.scss";

interface Props {
  busyLabel: string;
}

export function ClientReferralSkeleton({ busyLabel }: Props) {
  return (
    <div
      className={styles.wrap}
      role="status"
      aria-busy="true"
      aria-label={busyLabel}
    >
      <div className={`${styles.block} ${styles.blockCode}`} />
      <div className={`${styles.block} ${styles.blockStats}`} />
      <div className={`${styles.block} ${styles.blockRules}`} />
      <div className={styles.list}>
        <div className={`${styles.block} ${styles.blockRow}`} />
        <div className={`${styles.block} ${styles.blockRow}`} />
        <div className={`${styles.block} ${styles.blockRow}`} />
      </div>
    </div>
  );
}
