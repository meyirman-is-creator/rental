"use client";

/// <reference types="google.maps" />

import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import {
  APIProvider,
  Map,
  MapCameraChangedEvent,
  MapCameraProps,
} from "@vis.gl/react-google-maps";
import { MOCK_CARS } from "@/shared/constants/mock-cars";
import { Car, CarStatus } from "@/shared/types/car";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { setSelectedCar } from "../model/clientMapSlice";
import { selectSelectedCar } from "../model/selectors";
import {
  MdAdd,
  MdRemove,
  MdClose,
  MdMyLocation,
  MdHeadsetMic,
} from "react-icons/md";
import styles from "./client-map-page.module.scss";
import {
  ClientMapCarBottomSheet,
  ClientMapServiceZonePolygon,
  ClientMapCarMarker,
  ClientMapUserLocationMarker,
  ClientMapSupports,
} from "@/widgets/client-map";

// ─── Zoom constraints ───────────────────────────────────────────
const ZOOM = { MIN: 10, MAX: 18, DEFAULT: 13, CAR_FOCUS: 15 } as const;

// ─── Main Map Page ──────────────────────────────────────────────
export function ClientMapPage() {
  const dispatch = useAppDispatch();
  const selectedCar = useAppSelector(selectSelectedCar);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Filter only free cars with valid coordinates
  const validCars = useMemo(
    () => MOCK_CARS.filter((c) => c.latitude != null && c.longitude != null && c.status === CarStatus.FREE),
    []
  );

  // Camera state
  const [cameraProps, setCameraProps] = useState<MapCameraProps>({
    center: { lat: 43.222, lng: 76.8512 },
    zoom: ZOOM.DEFAULT,
  });

  const handleCameraChanged = useCallback(
    (e: MapCameraChangedEvent) => {
      const { center, zoom, heading, tilt } = e.detail;
      setCameraProps({ center, zoom, heading, tilt });
    },
    []
  );

  const handleCarClick = useCallback(
    (car: Car) => {
      dispatch(setSelectedCar(car));
      if (car.latitude != null && car.longitude != null) {
        setCameraProps({
          center: { lat: car.latitude, lng: car.longitude },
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
        setCameraProps({
          center: { lat: latitude, lng: longitude },
          zoom: ZOOM.CAR_FOCUS,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
  }, []);

  // Позиция пользователя (показывается после запроса геолокации)
  const [userPosition, setUserPosition] = useState<{ lat: number; lng: number } | null>(null);

  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const handleExpandToggle = useCallback(() => {
    setSheetExpanded((prev) => !prev);
  }, []);

  // Reset expanded when sheet closes
  useEffect(() => {
    if (!selectedCar) setSheetExpanded(false);
  }, [selectedCar]);

  // Центрировать камеру на выбранной машине (напр. при переходе со списка)
  useEffect(() => {
    if (
      selectedCar?.latitude != null &&
      selectedCar?.longitude != null
    ) {
      setCameraProps({
        center: { lat: selectedCar.latitude, lng: selectedCar.longitude },
        zoom: ZOOM.CAR_FOCUS,
      });
    }
  }, [selectedCar?.id]);

  const apiKey = isMounted
    ? process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
    : "";

  if (!isMounted) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
      </div>
    );
  }

  if (!apiKey) {
    return (
      <div className={styles.loading}>
        <p>Google Maps API Key not found</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <APIProvider apiKey={apiKey} libraries={["marker", "places"]}>
        <div className={styles.mapWrapper}>
          <Map
            {...cameraProps}
            mapId={process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID"}
            onCameraChanged={handleCameraChanged}
            gestureHandling="greedy"
            disableDefaultUI
            clickableIcons={false}
            minZoom={ZOOM.MIN}
            maxZoom={ZOOM.MAX}
            restriction={{
              latLngBounds: { north: 44, south: 42, east: 79, west: 75 },
              strictBounds: true,
            }}
            style={{ width: "100%", height: "100%" }}
          >
            <ClientMapServiceZonePolygon />
            <ClientMapUserLocationMarker position={userPosition} />
            {validCars.map((car) => (
              <ClientMapCarMarker
                key={car.id}
                car={car}
                isSelected={selectedCar?.id === car.id}
                onClick={handleCarClick}
              />
            ))}
          </Map>
          {selectedCar && (
            <button
              type="button"
              className={styles.mapClickOverlay}
              onClick={handleCloseSheet}
              aria-label="Закрыть панель"
            />
          )}
        </div>
      </APIProvider>

      {/* Кнопка поддержки (top-right) */}
      <button
        type="button"
        className={styles.supportBtn}
        onClick={() => setSupportOpen(true)}
        aria-label="Поддержка"
        title="Поддержка"
      >
        <MdHeadsetMic size={22} aria-hidden />
      </button>

      {/* Zoom controls + геолокация (browser-first) */}
      <div className={styles.zoomControls} role="group" aria-label="Масштаб и местоположение">
        <button
          type="button"
          className={styles.zoomBtn}
          onClick={() =>
            setCameraProps((p) => ({
              ...p,
              zoom: Math.min((p.zoom || ZOOM.DEFAULT) + 1, ZOOM.MAX),
            }))
          }
          aria-label="Приблизить"
        >
          <MdAdd size={20} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.zoomBtn}
          onClick={() =>
            setCameraProps((p) => ({
              ...p,
              zoom: Math.max((p.zoom || ZOOM.DEFAULT) - 1, ZOOM.MIN),
            }))
          }
          aria-label="Отдалить"
        >
          <MdRemove size={20} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.geoBtn}
          onClick={handleMyLocation}
          aria-label="Моё местоположение"
          title="Моё местоположение"
        >
          <MdMyLocation size={22} aria-hidden />
        </button>
      </div>

      {/* Bottom Sheet */}
      {selectedCar && (
        <ClientMapCarBottomSheet
          car={selectedCar}
          onClose={handleCloseSheet}
          expanded={sheetExpanded}
          onExpandToggle={handleExpandToggle}
        />
      )}
      {/* Support sheet */}
      <ClientMapSupports
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
      />
    </div>
  );
}
