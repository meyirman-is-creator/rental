"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { MechanicInspectionMonthStats } from "@/entities/mechanic/inspection/list";
import { formatMinutesCompact } from "@/features/client/my-cars/trip-detail/format-trip";
import styles from "@/page-layers/mechanic/inspections/list/ui/mechanic-inspections-list-page.module.scss";

interface MechanicInspectionsMonthStatsProps {
  stats: MechanicInspectionMonthStats;
}

export function MechanicInspectionsMonthStats({
  stats,
}: MechanicInspectionsMonthStatsProps) {
  const t = useTranslations("mechanicInspections.stats");

  return (
    <div className={styles.statsCard}>
      <div className={styles.statsRow}>
        <span className={styles.statsLabel}>{t("inspectionsCount")}</span>
        <span className={styles.statsValue}>{stats.inspections_count}</span>
      </div>
      <div className={styles.statsRow}>
        <span className={styles.statsLabel}>{t("completed")}</span>
        <span className={styles.statsValue}>{stats.completed_count}</span>
      </div>
      <div className={styles.statsRow}>
        <span className={styles.statsLabel}>{t("inProgress")}</span>
        <span className={styles.statsValue}>{stats.in_progress_count}</span>
      </div>

      <hr className={styles.statsDivider} />

      <div className={styles.statsTotalRow}>
        <span className={styles.statsTotalLabel}>{t("totalMinutes")}</span>
        <span className={styles.statsTotalValue}>
          {formatMinutesCompact(stats.total_minutes)}
        </span>
      </div>
    </div>
  );
}
