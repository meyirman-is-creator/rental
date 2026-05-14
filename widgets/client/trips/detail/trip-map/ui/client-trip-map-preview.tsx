"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Maximize2, MapPin, Route } from "lucide-react";
import type {
  ClientTripRoute,
  ClientTripDetailRoutePreview,
} from "@/entities/client/trip/detail";
import { ClientTripDayTabs } from "../../trip-day-tabs";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

const ClientTripMapCanvas = dynamic(
  () => import("./client-trip-map-canvas").then((m) => m.ClientTripMapCanvas),
  {
    ssr: false,
    loading: () => <div className={styles.mapSkeleton} aria-hidden />,
  },
);

interface ClientTripMapPreviewProps {
  preview: ClientTripDetailRoutePreview;
  route: ClientTripRoute | null;
  selectedDayIndex: number;
  routeLoading: boolean;
  routeError: string | null;
  mapboxAccessToken: string;
  onLoadRoute: () => void;
  onOpenFullscreen: () => void;
  onSelectDay: (index: number) => void;
}

/**
 * Карта «История поездки» на главном экране для клиента.
 * До клика «Загрузить маршрут» — подложка с центром на точке старта и
 * overlay-кнопка. После загрузки — polyline выбранного дня.
 */
export function ClientTripMapPreview({
  preview,
  route,
  selectedDayIndex,
  routeLoading,
  routeError,
  mapboxAccessToken,
  onLoadRoute,
  onOpenFullscreen,
  onSelectDay,
}: ClientTripMapPreviewProps) {
  const t = useTranslations("clientTripDetail");

  const routeLoaded = !!route;
  const dayCoordinates =
    route?.days?.[selectedDayIndex]?.coordinates ?? null;

  const showLoadButton = preview.has_route && !routeLoaded;
  const showUnavailable =
    (!preview.has_route || (routeLoaded && route?.available === false)) &&
    !routeLoading;

  const days = route?.days ?? [];
  const showDayTabs =
    routeLoaded && route?.available !== false && days.length > 1;

  return (
    <section className={styles.mapSection}>
      <h3 className={styles.mapTitle}>{t("tripHistoryTitle")}</h3>

      <div className={styles.mapCard}>
        <div className={styles.mapCanvasWrap}>
          <ClientTripMapCanvas
            preview={preview}
            dayCoordinates={dayCoordinates}
            mapboxAccessToken={mapboxAccessToken}
            interactive={routeLoaded && route?.available !== false}
          />

          {routeLoaded && route?.available !== false && (
            <button
              type="button"
              className={styles.mapFullscreenBtn}
              onClick={onOpenFullscreen}
              aria-label={t("openFullscreen")}
            >
              <Maximize2 size={18} strokeWidth={1.8} aria-hidden />
            </button>
          )}

          {showLoadButton && !routeLoading && (
            <div className={styles.mapOverlay}>
              <button
                type="button"
                className={styles.mapLoadBtn}
                onClick={onLoadRoute}
              >
                <Route size={16} strokeWidth={1.8} aria-hidden />
                <span>{t("loadRoute")}</span>
              </button>
              {routeError && (
                <p className={styles.mapOverlayError}>{t("routeError")}</p>
              )}
            </div>
          )}

          {routeLoading && (
            <div className={styles.mapOverlay}>
              <div className={styles.mapOverlayLoader}>
                <span className={styles.mapLoaderSpinner} aria-hidden />
                <span>{t("routeLoading")}</span>
              </div>
            </div>
          )}

          {showUnavailable && (
            <div className={styles.mapOverlay}>
              <div className={styles.mapUnavailable}>
                <MapPin size={18} strokeWidth={1.8} aria-hidden />
                <span>{t("routeUnavailable")}</span>
              </div>
            </div>
          )}
        </div>

        {showDayTabs && (
          <div className={styles.mapCardDayTabs}>
            <p className={styles.mapCardDayTabsLabel}>{t("routeByDays")}</p>
            <ClientTripDayTabs
              days={days}
              selectedIndex={selectedDayIndex}
              onSelect={onSelectDay}
              variant="light"
              embedded
            />
          </div>
        )}
      </div>
    </section>
  );
}
