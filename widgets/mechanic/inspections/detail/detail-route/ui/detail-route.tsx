"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { MapPin } from "lucide-react";
import type { MechanicInspectionDetailRoutePreview } from "@/entities/mechanic/inspection/list";
import { useLoadInspectionRoute } from "@/features/mechanic/inspections/detail/load-route";
import type {
  ClientTripDetailRoutePreview,
  ClientTripRouteCoordinate,
} from "@/entities/client/trip/detail";
import styles from "./detail-route.module.scss";

const MapCanvas = dynamic(
  () =>
    import(
      "@/widgets/client/trips/detail/trip-map/ui/client-trip-map-canvas"
    ).then((m) => m.ClientTripMapCanvas),
  {
    ssr: false,
    loading: () => <div className={styles.mapCanvas} aria-hidden />,
  },
);

interface DetailRouteProps {
  inspectionId: string;
  routePreview: MechanicInspectionDetailRoutePreview;
}

export function DetailRoute({ inspectionId, routePreview }: DetailRouteProps) {
  const t = useTranslations("mechanicInspectionDetail");
  const mapboxAccessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

  const {
    route,
    loading: routeLoading,
    error: routeError,
    load: loadRoute,
  } = useLoadInspectionRoute(inspectionId);

  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  const dayCount = route?.days.length ?? 0;
  const safeDayIndex = Math.min(selectedDayIndex, Math.max(0, dayCount - 1));
  const dayCoordinates =
    (route?.days[safeDayIndex]?.coordinates ?? null) as
      | ClientTripRouteCoordinate[]
      | null;
  const previewForCanvas: ClientTripDetailRoutePreview = {
    start_latitude: routePreview.start_latitude,
    start_longitude: routePreview.start_longitude,
    end_latitude: routePreview.end_latitude,
    end_longitude: routePreview.end_longitude,
    duration_over_24h: routePreview.duration_over_24h,
    has_route: routePreview.has_route,
  };

  const routeLoaded = !!route;
  const routeUnavailable =
    !routePreview.has_route ||
    (routeLoaded && route?.available === false);

  return (
    <div className={styles.mapCard}>
      <div className={styles.mapHeader}>
        <h3 className={styles.mapTitle}>
          <MapPin
            size={14}
            strokeWidth={2}
            aria-hidden
            style={{ verticalAlign: "-2px", marginRight: 6 }}
          />
          {t("route.title")}
        </h3>
        {routePreview.has_route && !routeLoaded ? (
          <button
            type="button"
            className={styles.mapLoadBtn}
            onClick={loadRoute}
            disabled={routeLoading}
          >
            {routeLoading ? t("route.loading") : t("route.load")}
          </button>
        ) : null}
      </div>

      <div className={styles.mapBody}>
        {routeUnavailable ? (
          <div className={styles.mapPlaceholder}>
            <MapPin size={28} strokeWidth={1.6} aria-hidden />
            <p className={styles.mapPlaceholderText}>
              {routeError
                ? t("route.errorMessage")
                : t("route.unavailable")}
            </p>
          </div>
        ) : !routeLoaded ? (
          <div className={styles.mapPlaceholder}>
            <MapPin size={28} strokeWidth={1.6} aria-hidden />
            <p className={styles.mapPlaceholderText}>
              {routeLoading ? t("route.loading") : t("route.hint")}
            </p>
          </div>
        ) : (
          <div className={styles.mapCanvasWrap}>
            <MapCanvas
              preview={previewForCanvas}
              dayCoordinates={dayCoordinates}
              mapboxAccessToken={mapboxAccessToken}
              className={styles.mapCanvas}
            />
          </div>
        )}
      </div>

      {routeLoaded && dayCount > 1 ? (
        <div className={styles.mapDayTabs}>
          {route?.days.map((day, idx) => {
            const active = idx === safeDayIndex;
            const classes = [styles.mapDayChip];
            if (active) classes.push(styles.mapDayChipActive);
            return (
              <button
                key={day.day_index}
                type="button"
                className={classes.join(" ")}
                onClick={() => setSelectedDayIndex(idx)}
              >
                {t("route.day", { index: day.day_index })}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
