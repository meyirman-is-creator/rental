"use client";

import { useLocale, useTranslations } from "next-intl";
import { Clock, Zap } from "lucide-react";
import type { RentalProjection } from "@/entities/mechanic/vehicle";
import { formatRentalTime } from "@/shared/lib/time";
import styles from "./rental-projection-mini.module.scss";

interface Props {
  projection: RentalProjection;
}

export function RentalProjectionMini({ projection }: Props) {
  const t = useTranslations("mechanicVehiclesList.card.projection");
  const locale = useLocale();

  const packageEnd = formatRentalTime(projection.packageEndAt, locale);
  const effectiveEnd = formatRentalTime(projection.effectiveRentalEndAt, locale);

  if (!packageEnd && !effectiveEnd && projection.minutesRemainingOnBalance == null) {
    return null;
  }

  return (
    <div className={styles.root}>
      {projection.inOvertime ? (
        <span className={styles.overtimeBadge}>
          <Zap size={11} strokeWidth={2.4} aria-hidden />
          {t("overtime")}
        </span>
      ) : null}
      {packageEnd ? (
        <div className={styles.row}>
          <Clock size={13} strokeWidth={2.2} aria-hidden className={styles.icon} />
          <span className={styles.label}>{t("packageEnd")}:</span>
          <span className={styles.value}>{packageEnd}</span>
        </div>
      ) : null}
      {effectiveEnd ? (
        <div className={styles.row}>
          <Clock size={13} strokeWidth={2.2} aria-hidden className={styles.icon} />
          <span className={styles.label}>{t("fullRentalEnd")}:</span>
          <span className={styles.value}>{effectiveEnd}</span>
        </div>
      ) : null}
      {projection.minutesRemainingOnBalance != null ? (
        <div className={styles.balanceRow}>
          {t("minutesOnBalance", { min: projection.minutesRemainingOnBalance })}
        </div>
      ) : null}
    </div>
  );
}
