"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import {
  useClientTripDaySelector,
  useClientTripMapViewer,
} from "@/features/client/trips/detail";
import {
  useClientTripDetail,
  useClientTripRoute,
} from "@/entities/client/trip/detail";
import {
  ClientTripActionHistory,
  ClientTripFuelMileage,
  ClientTripInfoCard,
  ClientTripMapFullscreen,
  ClientTripMapPreview,
  ClientTripPhotoSection,
  ClientTripPricingBreakdownCard,
  ClientTripRentalTiming,
  ClientTripReviewCard,
  ClientTripRouteSummary,
  ClientTripTimeline,
  ClientTripVehicleHeader,
  ClientTripWalletTransactions,
} from "@/widgets/client/trips/detail";
import { ClientTripDetailSkeleton } from "./client-trip-detail-skeleton";
import styles from "./client-trip-detail-page.module.scss";

interface ClientTripDetailPageProps {
  tripId: string;
}

export function ClientTripDetailPage({ tripId }: ClientTripDetailPageProps) {
  const router = useRouter();
  const t = useTranslations("clientTripDetail");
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
          <MdArrowBack size={22} aria-hidden />
        </button>
      ),
      right: null,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader, router]);

  const {
    data: trip,
    loading: tripLoading,
    error: tripError,
    refetch: refetchTrip,
  } = useClientTripDetail(tripId);

  const {
    route,
    loading: routeLoading,
    error: routeError,
    load: loadRoute,
  } = useClientTripRoute(tripId);

  const daySelector = useClientTripDaySelector(route?.days ?? []);
  const mapViewer = useClientTripMapViewer();

  if (tripLoading && !trip) {
    return (
      <div className={styles.container}>
        <ClientTripDetailSkeleton busyLabel={t("loading")} />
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
        <ClientTripVehicleHeader vehicle={trip.vehicle} />

        <ClientTripMapPreview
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

        <ClientTripTimeline trip={trip} />

        <ClientTripRouteSummary trip={trip} route={route} />

        <ClientTripRentalTiming timing={trip.timing} />

        <ClientTripInfoCard trip={trip} />

        <ClientTripPricingBreakdownCard breakdown={trip.pricing_breakdown} />

        <ClientTripFuelMileage fuel={trip.fuel} mileage={trip.mileage} />

        <ClientTripWalletTransactions transactions={trip.wallet_transactions} />

        <ClientTripReviewCard trip={trip} />

        <ClientTripActionHistory actions={trip.action_history} />

        <ClientTripPhotoSection
          title={t("photos.clientBefore")}
          photos={trip.photos.client_before.photos}
        />
        <ClientTripPhotoSection
          title={t("photos.clientAfter")}
          photos={trip.photos.client_after.photos}
        />
      </div>

      {mapViewer.fullscreen && route?.available !== false && route && (
        <ClientTripMapFullscreen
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
