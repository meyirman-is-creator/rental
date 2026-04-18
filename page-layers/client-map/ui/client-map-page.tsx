"use client";

import React, {
  useState,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
} from "react";
import dynamic from "next/dynamic";
import type { ViewStateChangeEvent } from "react-map-gl/mapbox";
import { useTranslations } from "next-intl";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { Car } from "@/shared/types/car";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { selectVehicles } from "@/entities/client";
import { setSelectedCar } from "../model/clientMapSlice";
import { selectSelectedCar } from "../model/selectors";
import {
  MdAdd,
  MdRemove,
  MdMyLocation,
  MdHeadsetMic,
} from "react-icons/md";
import styles from "./client-map-page.module.scss";
import {
  ClientMapCarBottomSheet,
  ClientMapSupports,
} from "@/widgets/client-map";
import type { ClientMapViewState } from "@/widgets/client-map/client-map-mapbox";

// ─── Zoom constraints ───────────────────────────────────────────
const ZOOM = { MIN: 10, MAX: 18, DEFAULT: 13, CAR_FOCUS: 15 } as const;

const INITIAL_VIEW: ClientMapViewState = {
  longitude: 76.8512,
  latitude: 43.222,
  zoom: ZOOM.DEFAULT,
};

const ClientMapMapbox = dynamic(
  () =>
    import("@/widgets/client-map/client-map-mapbox").then((mod) => mod.ClientMapMapbox),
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
  const dispatch = useAppDispatch();
  const selectedCar = useAppSelector(selectSelectedCar);
  const t = useTranslations("clientMap");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();
  const [isMounted, setIsMounted] = useState(false);

  useLayoutEffect(() => {
    setHeader({ title: tCommon("nav.map"), left: null, right: null });
    return () => setHeader({ title: null, left: null, right: null });
  }, [tCommon, setHeader]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const vehicles = useAppSelector(selectVehicles);
  const validCars = useMemo(
    () =>
      vehicles.filter(
        (c) =>
          c.latitude != null &&
          c.longitude != null &&
          c.status.toUpperCase() === "FREE"
      ),
    [vehicles]
  );

  const [viewState, setViewState] = useState<ClientMapViewState>(INITIAL_VIEW);

  const [userPosition, setUserPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const handleMove = useCallback((evt: ViewStateChangeEvent) => {
    setViewState(evt.viewState);
  }, []);

  const handleCarClick = useCallback(
    (car: Car) => {
      dispatch(setSelectedCar(car));
      if (car.latitude != null && car.longitude != null) {
        setViewState({
          longitude: car.longitude,
          latitude: car.latitude,
          zoom: ZOOM.CAR_FOCUS,
        });
      }
    },
    [dispatch]
  );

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
  const [supportOpen, setSupportOpen] = useState(false);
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
        <ClientMapMapbox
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

      <button
        type="button"
        className={styles.supportBtn}
        onClick={() => setSupportOpen(true)}
        aria-label={t("support")}
        title={t("support")}
      >
        <MdHeadsetMic size={22} aria-hidden />
      </button>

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
          <MdAdd size={20} aria-hidden />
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
          <MdRemove size={20} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.geoBtn}
          onClick={handleMyLocation}
          aria-label={t("myLocation")}
          title={t("myLocation")}
        >
          <MdMyLocation size={22} aria-hidden />
        </button>
      </div>

      {selectedCar && (
        <ClientMapCarBottomSheet
          car={selectedCar}
          onClose={handleCloseSheet}
          expanded={sheetExpanded}
          onExpandToggle={handleExpandToggle}
        />
      )}
      <ClientMapSupports
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
      />
    </div>
  );
}
