"use client";

import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { ClientTripTiming } from "@/entities/client/trip/detail";
import { formatClientTripDateTime } from "@/features/client/trips/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripRentalTimingProps {
  timing: ClientTripTiming;
}

export function ClientTripRentalTiming({ timing }: ClientTripRentalTimingProps) {
  const t = useTranslations("clientTripDetail");

  const bookedLabel = useMemo(() => {
    const n = timing.duration_booked;
    if (n == null || !Number.isFinite(n)) return "—";
    const u = timing.duration_booked_unit;
    if (u === "minutes") return t("timing.bookedMinutes", { n });
    if (u === "hours") return t("timing.bookedHours", { n });
    if (u === "days") return t("timing.bookedDays", { n });
    return String(n);
  }, [timing.duration_booked, timing.duration_booked_unit, t]);

  const daysEquiv =
    timing.actual_days_equivalent > 0
      ? t("timing.actualDays", {
          n: timing.actual_days_equivalent.toFixed(2),
        })
      : "—";

  return (
    <section className={styles.summarySection}>
      <h3 className={styles.summaryTitle}>{t("timing.title")}</h3>
      <div className={styles.summaryCard}>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t("timing.reservation")}</span>
          <span className={styles.summaryValue}>
            {formatClientTripDateTime(timing.reservation_time)}
          </span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t("timing.start")}</span>
          <span className={styles.summaryValue}>
            {formatClientTripDateTime(timing.start_time)}
          </span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t("timing.end")}</span>
          <span className={styles.summaryValue}>
            {formatClientTripDateTime(timing.end_time)}
          </span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t("timing.durationMinutes")}</span>
          <span className={styles.summaryValue}>
            {timing.duration_minutes > 0
              ? t("timing.minutesValue", { n: timing.duration_minutes })
              : "—"}
          </span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t("timing.baseTime")}</span>
          <span className={styles.summaryValue}>{bookedLabel}</span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t("timing.actualDaysEquiv")}</span>
          <span className={styles.summaryValue}>{daysEquiv}</span>
        </div>
      </div>
    </section>
  );
}
