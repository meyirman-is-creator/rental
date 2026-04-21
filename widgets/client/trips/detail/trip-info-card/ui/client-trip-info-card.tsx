"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripDetail } from "@/entities/client/trip/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripInfoCardProps {
  trip: ClientTripDetail;
}

const KNOWN_RENTAL_KEYS = new Set(["minutes", "hours", "days"]);

/**
 * Краткая карточка: тип тарифа и водитель. Время и даты — в `ClientTripRentalTiming`.
 */
export function ClientTripInfoCard({ trip }: ClientTripInfoCardProps) {
  const t = useTranslations("clientTripDetail");

  const rentalKey = KNOWN_RENTAL_KEYS.has(trip.rental_type)
    ? (trip.rental_type as "minutes" | "hours" | "days")
    : "minutes";

  return (
    <section className={styles.infoSection}>
      <h3 className={styles.infoTitle}>{t("tripInfo.title")}</h3>

      <div className={styles.infoCard}>
        <Row
          label={t("tripInfo.tariff")}
          value={t(`rentalType.${rentalKey}`)}
        />
        {trip.with_driver && (
          <Row label={t("tripInfo.withDriver")} value={t("tripInfo.yes")} />
        )}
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
