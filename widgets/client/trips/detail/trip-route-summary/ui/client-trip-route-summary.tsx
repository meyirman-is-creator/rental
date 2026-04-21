"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type {
  ClientTripDetail,
  ClientTripRoute,
} from "@/entities/client/trip/detail";
import { formatClientTripDurationHuman } from "@/features/client/trips/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripRouteSummaryProps {
  trip: ClientTripDetail;
  route: ClientTripRoute | null;
}

/**
 * Блок «Карта маршрута» — сводка по длительности, дням и точкам.
 * Показывает доступные данные даже до загрузки маршрута (длительность всегда есть).
 */
export function ClientTripRouteSummary({
  trip,
  route,
}: ClientTripRouteSummaryProps) {
  const t = useTranslations("clientTripDetail");

  const durationLabel = trip.route_preview.duration_over_24h
    ? formatClientTripDurationHuman(trip.duration_minutes)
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
