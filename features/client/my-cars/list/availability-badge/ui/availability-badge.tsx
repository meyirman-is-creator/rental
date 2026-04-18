"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { MyCarTimer } from "@/entities/client/my-car/list";
import {
  formatMinutes,
  getAvailableMinutes,
  isAboveThreshold,
} from "@/features/client/my-cars/list/availability-badge/lib/availability-threshold";
import styles from "@/page-layers/client/my-cars/list/ui/client-my-cars-page.module.scss";

export function AvailabilityBadge({ timer }: { timer: MyCarTimer }) {
  const t = useTranslations("clientMyCars.timer");
  const minutes = getAvailableMinutes(timer.total_seconds);
  const ok = isAboveThreshold(timer.total_seconds);

  return (
    <div
      className={`${styles.timerBar} ${ok ? styles.timerBarOk : styles.timerBarLow}`}
      aria-label={t("label")}
    >
      <span
        className={`${styles.timerBarDot} ${ok ? styles.timerBarDotOk : styles.timerBarDotLow}`}
        aria-hidden
      />
      <span className={styles.timerBarText}>
        <span className={styles.timerBarValue}>{formatMinutes(minutes)}</span>
        <span className={styles.timerBarSuffix}>{t("minutesShort")}</span>
      </span>
    </div>
  );
}
