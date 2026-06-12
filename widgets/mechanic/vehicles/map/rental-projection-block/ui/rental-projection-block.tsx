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

  // Минуты больше не выводим — механику интересно «к когда освободится»,
  // а не «сколько ещё». Только время с учётом баланса.
  const primary = projection.effectiveRentalEndAt ?? projection.packageEndAt;
  const deadline = formatDeadlineTime(primary);

  if (!deadline) return null;

  return (
    <section className={styles.block} aria-label={t("title")}>
      <h3 className={styles.title}>{t("title")}</h3>

      <span className={styles.deadlinePill}>
        <span className={styles.deadlineDot} aria-hidden />
        {t("freesAt", {
          time: `${projection.approximate ? "~" : ""}${deadline}`,
        })}
      </span>
    </section>
  );
}
