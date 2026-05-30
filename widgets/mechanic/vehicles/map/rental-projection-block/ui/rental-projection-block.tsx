"use client";

import { useTranslations } from "next-intl";
import {
  formatDeadlineTime,
  type FleetRentalProjection,
} from "@/entities/mechanic/vehicle";
import styles from "./rental-projection-block.module.scss";

interface Props {
  projection: FleetRentalProjection;
}

const DEADLINE_KEYS = [
  "estimated_end_time",
  "estimated_finish_at",
  "deadline",
  "rental_deadline",
  "finish_at",
  "ends_at",
  "free_at",
];

function pickDeadline(projection: FleetRentalProjection): string | null {
  for (const key of DEADLINE_KEYS) {
    const v = projection[key];
    if (typeof v === "string") return v;
  }
  return null;
}

function isPrimitive(v: unknown): v is string | number {
  return typeof v === "string" || typeof v === "number";
}

export function RentalProjectionBlock({ projection }: Props) {
  const t = useTranslations("mechanicVehiclesFleet.projection");
  const deadlineRaw = pickDeadline(projection);
  const deadline = formatDeadlineTime(deadlineRaw);

  const otherEntries = Object.entries(projection).filter(
    ([key, value]) => !DEADLINE_KEYS.includes(key) && isPrimitive(value),
  ) as [string, string | number][];

  if (!deadline && otherEntries.length === 0) return null;

  return (
    <section className={styles.block} aria-label={t("title")}>
      <h3 className={styles.title}>{t("title")}</h3>

      {deadline ? (
        <span className={styles.deadlinePill}>
          <span className={styles.deadlineDot} aria-hidden />
          {t("freesAt", { time: deadline })}
        </span>
      ) : null}

      {otherEntries.map(([key, value]) => (
        <div key={key} className={styles.row}>
          <span className={styles.rowLabel}>{key}</span>
          <span className={styles.rowValue}>{String(value)}</span>
        </div>
      ))}
    </section>
  );
}
