"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import {
  useTripDaySelector,
  useTripMapViewer,
} from "@/features/client/my-cars/trip-detail";
import {
  useTripDetail,
  useTripRoute,
} from "@/entities/client/my-car/trip-detail";
import {
  TripActionHistory,
  TripInfoCard,
  TripMapFullscreen,
  TripMapPreview,
  TripPhotoSection,
  TripRouteSummary,
  TripTimeline,
  TripVehicleHeader,
} from "@/widgets/client/my-cars/trip-detail";
import { ClientMyCarTripDetailSkeleton } from "./client-my-car-trip-detail-skeleton";
import styles from "./client-trip-detail-page.module.scss";

interface ClientTripDetailPageProps {
  carId: string;
  tripId: string;
}

export function ClientTripDetailPage({
  carId,
  tripId,
}: ClientTripDetailPageProps) {
  const router = useRouter();
  const t = useTranslations("clientMyCarTripDetail");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();

  const mapboxAccessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

  useLayoutEffect(() => {
    setHeader({
      title: t("pageTitle"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router]);

  const {
    data: trip,
    loading: tripLoading,
    error: tripError,
    refetch: refetchTrip,
  } = useTripDetail(carId, tripId);

  const {
    route,
    loading: routeLoading,
    error: routeError,
    load: loadRoute,
  } = useTripRoute(carId, tripId);

  const daySelector = useTripDaySelector(route?.days ?? []);
  const mapViewer = useTripMapViewer();

  if (tripLoading && !trip) {
    return (
      <div className={styles.container}>
        <ClientMyCarTripDetailSkeleton busyLabel={t("loading")} />
      </div>
    );
  }

  if (tripError || !trip) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{t("error")}</p>
          <button
            type="button"
            className={styles.retryBtn}
            onClick={refetchTrip}
          >
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <TripVehicleHeader vehicle={trip.vehicle} />

        <TripMapPreview
          preview={trip.route_preview}
          route={route}
          selectedDayIndex={daySelector.selectedIndex}
          routeLoading={routeLoading}
          routeError={routeError}
          mapboxAccessToken={mapboxAccessToken}
          onLoadRoute={loadRoute}
          onOpenFullscreen={mapViewer.open}
          onSelectDay={daySelector.selectIndex}
        />

        <TripTimeline trip={trip} />

        <TripRouteSummary trip={trip} route={route} />

        <TripInfoCard trip={trip} />

        <TripActionHistory actions={trip.action_history} />

        <TripPhotoSection
          title={t("photos.clientBefore")}
          photos={trip.photos.client_before.photos}
        />
        <TripPhotoSection
          title={t("photos.clientAfter")}
          photos={trip.photos.client_after.photos}
        />
        <TripPhotoSection
          title={t("photos.mechanicAfter")}
          photos={trip.photos.mechanic_after_inspection.photos}
        />
      </div>

      {mapViewer.fullscreen && route?.available !== false && route && (
        <TripMapFullscreen
          preview={trip.route_preview}
          route={route}
          selectedDayIndex={daySelector.selectedIndex}
          mapboxAccessToken={mapboxAccessToken}
          onSelectDay={daySelector.selectIndex}
          onClose={mapViewer.close}
        />
      )}
    </div>
  );
}
