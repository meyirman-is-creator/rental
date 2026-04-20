"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { TripDetail, TripRoute } from "@/entities/client/my-car/trip-detail";
import { formatDurationHuman } from "@/features/client/my-cars/trip-detail";
import styles from "@/page-layers/client/my-cars/trip-detail/ui/client-trip-detail-page.module.scss";

interface TripRouteSummaryProps {
  trip: TripDetail;
  route: TripRoute | null;
}

/**
 * Блок «Карта маршрута» — сводка по длительности, дням и точкам.
 * Показывает доступные данные даже до загрузки маршрута (длительность всегда есть).
 */
export function TripRouteSummary({ trip, route }: TripRouteSummaryProps) {
  const t = useTranslations("clientMyCarTripDetail");

  const durationLabel = trip.route_preview.duration_over_24h
    ? formatDurationHuman(trip.duration_minutes)
    : t("routeSummary.under24h");

  const daysCount = route?.summary.days_count ?? null;
  const pointsCount = route?.summary.total_points ?? null;

  return (
    <section className={styles.summarySection}>
      <h3 className={styles.summaryTitle}>{t("routeSummary.title")}</h3>

      <div className={styles.summaryCard}>
        <Row label={t("routeSummary.duration")} value={durationLabel} />
        <Row
          label={t("routeSummary.daysCount")}
          value={daysCount != null ? String(daysCount) : "—"}
        />
        <Row
          label={t("routeSummary.pointsCount")}
          value={pointsCount != null ? String(pointsCount) : "—"}
        />
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.summaryRow}>
      <span className={styles.summaryLabel}>{label}</span>
      <span className={styles.summaryValue}>{value}</span>
    </div>
  );
}
