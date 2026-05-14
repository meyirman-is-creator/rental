"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import type {
  TripRoute,
  TripRoutePreview,
} from "@/entities/client/my-car/trip-detail";
import { TripDayTabs } from "../../trip-day-tabs";
import styles from "@/page-layers/client/my-cars/trip-detail/ui/client-trip-detail-page.module.scss";

const TripMapCanvas = dynamic(
  () => import("./trip-map-canvas").then((m) => m.TripMapCanvas),
  {
    ssr: false,
    loading: () => <div className={styles.mapSkeleton} aria-hidden />,
  },
);

interface TripMapFullscreenProps {
  preview: TripRoutePreview;
  route: TripRoute | null;
  selectedDayIndex: number;
  mapboxAccessToken: string;
  onSelectDay: (index: number) => void;
  onClose: () => void;
}

/** Карта маршрута во весь экран с табами дней снизу. */
export function TripMapFullscreen({
  preview,
  route,
  selectedDayIndex,
  mapboxAccessToken,
  onSelectDay,
  onClose,
}: TripMapFullscreenProps) {
  const t = useTranslations("clientMyCarTripDetail");

  const days = route?.days ?? [];
  const dayCoordinates =
    route?.days?.[selectedDayIndex]?.coordinates ?? null;

  return (
    <div className={styles.fullscreenLayer} role="dialog" aria-modal="true">
      <div className={styles.fullscreenHeader}>
        <button
          type="button"
          className={styles.fullscreenBackBtn}
          onClick={onClose}
          aria-label={t("closeFullscreen")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
        <h2 className={styles.fullscreenTitle}>{t("routeSummary.title")}</h2>
        <span className={styles.fullscreenSpacer} aria-hidden />
      </div>

      <div className={styles.fullscreenMap}>
        <TripMapCanvas
          preview={preview}
          dayCoordinates={dayCoordinates}
          mapboxAccessToken={mapboxAccessToken}
          interactive
        />
      </div>

      {days.length > 1 && (
        <div className={styles.fullscreenDayTabs}>
          <TripDayTabs
            days={days}
            selectedIndex={selectedDayIndex}
            onSelect={onSelectDay}
            variant="dark"
          />
        </div>
      )}
    </div>
  );
}
