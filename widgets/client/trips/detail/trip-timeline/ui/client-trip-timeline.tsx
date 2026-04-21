"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { ClientTripDetail } from "@/entities/client/trip/detail";
import { formatClientTripDateTime } from "@/features/client/trips/detail";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripTimelineProps {
  trip: ClientTripDetail;
}

function formatCoord(lat: number | null, lon: number | null): string | null {
  if (lat == null || lon == null) return null;
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

/** Вертикальный таймлайн «старт → финиш» с датой и координатами для клиента. */
export function ClientTripTimeline({ trip }: ClientTripTimelineProps) {
  const t = useTranslations("clientTripDetail");

  const startDt = trip.start_time ?? trip.reservation_time;
  const endDt = trip.end_time;

  const startCoord = formatCoord(
    trip.route_preview.start_latitude,
    trip.route_preview.start_longitude,
  );
  const endCoord = formatCoord(
    trip.route_preview.end_latitude,
    trip.route_preview.end_longitude,
  );

  return (
    <section className={styles.timelineSection}>
      <div className={styles.timelineCard}>
        <div className={styles.timelineItem}>
          <div className={styles.timelineDotWrap}>
            <span className={styles.timelineDot} aria-hidden />
            <span className={styles.timelineLine} aria-hidden />
          </div>
          <div className={styles.timelineBody}>
            <p className={styles.timelineDate}>
              {formatClientTripDateTime(startDt)}
            </p>
            <p className={styles.timelineLocation}>
              {startCoord ?? t("noCoords")}
            </p>
          </div>
        </div>

        <div className={styles.timelineItem}>
          <div className={styles.timelineDotWrap}>
            <span className={styles.timelineDot} aria-hidden />
          </div>
          <div className={styles.timelineBody}>
            <p className={styles.timelineDate}>
              {formatClientTripDateTime(endDt)}
            </p>
            <p className={styles.timelineLocation}>
              {endCoord ?? t("noCoords")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
