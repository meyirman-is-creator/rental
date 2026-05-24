"use client";

import React, {
  useState,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
} from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import type { ViewStateChangeEvent } from "react-map-gl/mapbox";
import { useTranslations } from "next-intl";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  selectShowcaseVehicles,
  setSelectedCar,
  selectSelectedCar,
  useShowcaseWithPositions,
  carStatusBucket,
} from "@/entities/client/vehicle";
import { useSelectVehicleOnMap } from "@/features/client/vehicles/map/select-on-map";
import type { ClientMapViewState } from "@/features/client/map/lib/map-view-state";
import { Plus, Minus, LocateFixed } from "lucide-react";
import styles from "./client-map-page.module.scss";
import { ClientMapCarBottomSheet } from "@/widgets/client/vehicles/map";

// ─── Zoom constraints ───────────────────────────────────────────
const ZOOM = { MIN: 10, MAX: 18, DEFAULT: 13, CAR_FOCUS: 15 } as const;

const INITIAL_VIEW: ClientMapViewState = {
  longitude: 76.8512,
  latitude: 43.222,
  zoom: ZOOM.DEFAULT,
};

const MapView = dynamic(
  () =>
    import("@/widgets/client/vehicles/map/map-view").then((mod) => mod.MapView),
  {
    ssr: false,
    loading: () => (
      <div className={styles.loading}>
        <div className={styles.spinner} />
      </div>
    ),
  }
);

// ─── Main Map Page ──────────────────────────────────────────────
export function ClientMapPage() {
  useShowcaseWithPositions("default");

  const dispatch = useAppDispatch();
  const selectedCar = useAppSelector(selectSelectedCar);
  const searchParams = useSearchParams();
  const deepLinkCarId = searchParams.get("car");
  const t = useTranslations("clientMap");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();
  const [isMounted, setIsMounted] = useState(false);
  const [pendingCarId, setPendingCarId] = useState<string | null>(
    deepLinkCarId,
  );

  useLayoutEffect(() => {
    setHeader({ title: tCommon("nav.map"), left: <></>, right: <></> });
    return () => setHeader({ title: null, left: null, right: null });
  }, [tCommon, setHeader]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const vehicles = useAppSelector(selectShowcaseVehicles);
  const validCars = useMemo(
    () =>
      vehicles.filter(
        (c) =>
          c.latitude != null &&
          c.longitude != null &&
          carStatusBucket(c.status) === "free" &&
          c.show_on_client_map !== false,
      ),
    [vehicles],
  );

  const [viewState, setViewState] = useState<ClientMapViewState>(INITIAL_VIEW);

  const handleCarClick = useSelectVehicleOnMap(setViewState, ZOOM.CAR_FOCUS);

  const [userPosition, setUserPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const handleMove = useCallback((evt: ViewStateChangeEvent) => {
    setViewState(evt.viewState);
  }, []);

  const handleCloseSheet = useCallback(() => {
    dispatch(setSelectedCar(null));
  }, [dispatch]);

  const handleMyLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserPosition({ lat: latitude, lng: longitude });
        setViewState({
          longitude,
          latitude,
          zoom: ZOOM.CAR_FOCUS,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
  }, []);

  const [sheetExpanded, setSheetExpanded] = useState(false);
  const handleExpandToggle = useCallback(() => {
    setSheetExpanded((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!selectedCar) setSheetExpanded(false);
  }, [selectedCar]);

  useEffect(() => {
    const lat = selectedCar?.latitude;
    const lng = selectedCar?.longitude;
    if (lat != null && lng != null) {
      setViewState((prev) => ({
        ...prev,
        longitude: lng,
        latitude: lat,
        zoom: ZOOM.CAR_FOCUS,
      }));
    }
  }, [selectedCar?.id]);

  // Deep-link from list: /client/vehicles/map?car=<sid>
  useEffect(() => {
    if (!pendingCarId) return;
    const car = vehicles.find((c) => c.id === pendingCarId);
    if (!car) return; // ждём, пока подписка подтянет машины
    dispatch(setSelectedCar(car));
    setPendingCarId(null);
  }, [pendingCarId, vehicles, dispatch]);

  const accessToken = isMounted
    ? process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? ""
    : "";

  if (!isMounted) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className={styles.loading}>
        <p>{t("apiKeyNotFound")}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.mapWrapper}>
        <MapView
          viewState={viewState}
          onMove={handleMove}
          validCars={validCars}
          selectedCar={selectedCar}
          userPosition={userPosition}
          onCarClick={handleCarClick}
          mapboxAccessToken={accessToken}
        />
        {selectedCar && (
          <button
            type="button"
            className={styles.mapClickOverlay}
            onClick={handleCloseSheet}
            aria-label={t("closePanel")}
          />
        )}
      </div>

      <div
        className={styles.zoomControls}
        role="group"
        aria-label={t("zoomAndLocation")}
      >
        <button
          type="button"
          className={styles.zoomBtn}
          onClick={() =>
            setViewState((p) => ({
              ...p,
              zoom: Math.min((p.zoom ?? ZOOM.DEFAULT) + 1, ZOOM.MAX),
            }))
          }
          aria-label={t("zoomIn")}
        >
          <Plus size={20} strokeWidth={2} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.zoomBtn}
          onClick={() =>
            setViewState((p) => ({
              ...p,
              zoom: Math.max((p.zoom ?? ZOOM.DEFAULT) - 1, ZOOM.MIN),
            }))
          }
          aria-label={t("zoomOut")}
        >
          <Minus size={20} strokeWidth={2} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.geoBtn}
          onClick={handleMyLocation}
          aria-label={t("myLocation")}
          title={t("myLocation")}
        >
          <LocateFixed size={22} strokeWidth={2} aria-hidden />
        </button>
      </div>

      {!selectedCar && (
        <div
          className={styles.legend}
          role="group"
          aria-label={t("legend.title")}
        >
          <div className={styles.legendRow}>
            <span
              className={`${styles.legendSwatch} ${styles.legendSwatchRiding}`}
              aria-hidden
            />
            <span className={styles.legendLabel}>
              {t("legend.ridingZone")}
            </span>
          </div>
          <div className={styles.legendRow}>
            <span
              className={`${styles.legendSwatch} ${styles.legendSwatchCompletion}`}
              aria-hidden
            />
            <span className={styles.legendLabel}>
              {t("legend.completionZone")}
            </span>
          </div>
        </div>
      )}

      {selectedCar && (
        <ClientMapCarBottomSheet
          car={selectedCar}
          onClose={handleCloseSheet}
          expanded={sheetExpanded}
          onExpandToggle={handleExpandToggle}
        />
      )}
    </div>
  );
}
