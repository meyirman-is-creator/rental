"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, ClipboardList, Truck } from "lucide-react";
import type { MechanicProfileWorkStats } from "@/entities/mechanic/profile";
import styles from "./mechanic-profile-work-stats.module.scss";

interface MechanicProfileWorkStatsCardProps {
  stats: MechanicProfileWorkStats;
}

export function MechanicProfileWorkStatsCard({
  stats,
}: MechanicProfileWorkStatsCardProps) {
  const t = useTranslations("mechanicProfile.work");

  return (
    <section className={styles.card}>
      <h3 className={styles.title}>{t("title")}</h3>
      <div className={styles.grid}>
        <div className={styles.cell}>
          <div className={`${styles.iconWrap} ${styles.iconCompleted}`}>
            <CheckCircle2 size={18} strokeWidth={1.8} aria-hidden />
          </div>
          <div className={styles.body}>
            <span className={styles.value}>{stats.completedInspectionsCount}</span>
            <span className={styles.label}>{t("completed")}</span>
          </div>
        </div>

        <div className={styles.cell}>
          <div className={`${styles.iconWrap} ${styles.iconInProgress}`}>
            <ClipboardList size={18} strokeWidth={1.8} aria-hidden />
          </div>
          <div className={styles.body}>
            <span className={styles.value}>
              {stats.inProgressInspectionsCount}
            </span>
            <span className={styles.label}>{t("inProgress")}</span>
          </div>
        </div>

        <div className={styles.cell}>
          <div className={`${styles.iconWrap} ${styles.iconDeliveries}`}>
            <Truck size={18} strokeWidth={1.8} aria-hidden />
          </div>
          <div className={styles.body}>
            <span className={styles.value}>
              {stats.completedDeliveriesCount}
            </span>
            <span className={styles.label}>{t("deliveries")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
