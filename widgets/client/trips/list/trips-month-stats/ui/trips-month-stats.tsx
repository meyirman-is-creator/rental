"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientMonthStats } from "@/entities/client/trip/list";
import {
  formatMinutesCompact,
  formatMoney,
} from "@/features/client/my-cars/trip-detail/format-trip";
import styles from "@/page-layers/client/trips/list/ui/client-trips-list-page.module.scss";

interface TripsMonthStatsProps {
  stats: ClientMonthStats;
}

export function TripsMonthStats({ stats }: TripsMonthStatsProps) {
  const t = useTranslations("clientTrips.stats");

  return (
    <div className={styles.statsCard}>
      <div className={styles.statsRow}>
        <span className={styles.statsLabel}>{t("tripsCount")}</span>
        <span className={styles.statsValue}>{stats.trips_count}</span>
      </div>
      <div className={styles.statsRow}>
        <span className={styles.statsLabel}>{t("spentMinutes")}</span>
        <span className={styles.statsValue}>
          {formatMinutesCompact(stats.spent_minutes)}
        </span>
      </div>

      <hr className={styles.statsDivider} />

      <div className={styles.statsTotalRow}>
        <span className={styles.statsTotalLabel}>{t("totalSpent")}</span>
        <span className={styles.statsTotalValue}>
          {formatMoney(stats.total_spent)}
        </span>
      </div>
    </div>
  );
}
