"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { MonthStats } from "@/entities/client/my-car/detail";
import {
  formatMinutesCompact,
  formatMoney,
} from "@/features/client/my-cars/trip-detail/format-trip";
import styles from "@/page-layers/client/my-cars/detail/ui/client-my-car-detail-page.module.scss";

interface StatsCardProps {
  stats: MonthStats;
}

export function StatsCard({ stats }: StatsCardProps) {
  const t = useTranslations("clientMyCarDetail.stats");

  return (
    <div className={styles.statsCard}>
      <div className={styles.statsRow}>
        <span className={styles.statsLabel}>{t("tripsCount")}</span>
        <span className={styles.statsValue}>{stats.trips_count}</span>
      </div>
      <div className={styles.statsRow}>
        <span className={styles.statsLabel}>{t("availableMinutes")}</span>
        <span className={styles.statsValue}>
          {formatMinutesCompact(stats.available_minutes)}
        </span>
      </div>
      <div className={styles.statsRow}>
        <span className={styles.statsLabel}>{t("spentMinutes")}</span>
        <span className={styles.statsValue}>
          {formatMinutesCompact(stats.spent_minutes)}
        </span>
      </div>

      <hr className={styles.statsDivider} />

      <div className={styles.statsEarningsRow}>
        <span className={styles.statsEarningsLabel}>{t("earnings")}</span>
        <span className={styles.statsEarningsValue}>
          {formatMoney(stats.earnings)}
        </span>
      </div>
    </div>
  );
}
