"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { TripDetail } from "@/entities/client/my-car/trip-detail";
import {
  formatDurationHuman,
  formatMoney,
  formatTimeHM,
  formatTripDate,
} from "@/features/client/my-cars/trip-detail";
import styles from "@/page-layers/client/my-cars/trip-detail/ui/client-trip-detail-page.module.scss";

interface TripInfoCardProps {
  trip: TripDetail;
}

const KNOWN_RENTAL_KEYS = new Set(["minutes", "hours", "days"]);

export function TripInfoCard({ trip }: TripInfoCardProps) {
  const t = useTranslations("clientMyCarTripDetail");

  const rentalKey = KNOWN_RENTAL_KEYS.has(trip.rental_type)
    ? (trip.rental_type as "minutes" | "hours" | "days")
    : "minutes";

  const dateSource = trip.start_time ?? trip.reservation_time;

  return (
    <section className={styles.infoSection}>
      <h3 className={styles.infoTitle}>{t("tripInfo.title")}</h3>

      <div className={styles.infoCard}>
        <Row label={t("tripInfo.date")} value={formatTripDate(dateSource)} />
        <Row
          label={t("tripInfo.tariff")}
          value={t(`rentalType.${rentalKey}`)}
        />
        <Row
          label={t("tripInfo.startTime")}
          value={formatTimeHM(trip.start_time)}
        />
        <Row
          label={t("tripInfo.endTime")}
          value={formatTimeHM(trip.end_time)}
        />
        <Row
          label={t("tripInfo.duration")}
          value={formatDurationHuman(trip.duration_minutes)}
        />

        <div className={styles.infoDivider} />

        {trip.is_owner_trip && (trip.fuel_cost != null || trip.delivery_cost != null) && (
          <>
            {(trip.fuel_cost ?? 0) > 0 && (
              <Row label={t("fuel")} value={formatMoney(trip.fuel_cost)} muted />
            )}
            {(trip.delivery_cost ?? 0) > 0 && (
              <Row
                label={t("delivery")}
                value={formatMoney(trip.delivery_cost)}
                muted
              />
            )}
            <div className={styles.infoDivider} />
          </>
        )}

        <div className={styles.infoEarningsRow}>
          <span className={styles.infoEarningsLabel}>
            {t("tripInfo.earnings")}
          </span>
          <span className={styles.infoEarningsValue}>
            {formatMoney(trip.earnings)}
          </span>
        </div>
      </div>
    </section>
  );
}

function Row({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  const valueClasses = [styles.infoValue];
  if (muted) valueClasses.push(styles.infoValueMuted);
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={valueClasses.join(" ")}>{value || "—"}</span>
    </div>
  );
}
