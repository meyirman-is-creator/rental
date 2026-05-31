"use client";

import { useTranslations } from "next-intl";
import {
  formatDeadlineTime,
  type RentalProjection,
} from "@/entities/mechanic/vehicle";
import styles from "./rental-projection-block.module.scss";

interface Props {
  projection: RentalProjection;
}

export function RentalProjectionBlock({ projection }: Props) {
  const t = useTranslations("mechanicVehiclesFleet.projection");

  const primary = projection.effectiveRentalEndAt ?? projection.packageEndAt;
  const deadline = formatDeadlineTime(primary);

  if (!deadline && projection.minutesRemainingOnBalance == null) {
    return null;
  }

  return (
    <section className={styles.block} aria-label={t("title")}>
      <h3 className={styles.title}>{t("title")}</h3>

      {deadline ? (
        <span className={styles.deadlinePill}>
          <span className={styles.deadlineDot} aria-hidden />
          {t("freesAt", { time: deadline })}
        </span>
      ) : null}

      {projection.minutesRemainingOnBalance != null ? (
        <div className={styles.row}>
          <span className={styles.rowLabel}>balance</span>
          <span className={styles.rowValue}>
            {projection.minutesRemainingOnBalance} min
          </span>
        </div>
      ) : null}
    </section>
  );
}
