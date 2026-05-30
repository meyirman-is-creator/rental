"use client";

import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type { ViewStateChangeEvent } from "react-map-gl/mapbox";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  selectFleetVehicles,
  selectFleetViewerRole,
  selectSelectedMechanicVehicle,
  selectSelectedMechanicVehicleId,
} from "@/entities/mechanic/vehicle";
import {
  FleetLegend,
  FleetToolbar,
  ZoomControls,
  applyFleetFilter,
  useCloseSelectedVehicle,
  useFocusSelectedVehicle,
  useSelectVehicleOnMap,
  type FleetFilter,
} from "@/features/mechanic/vehicles/map";
import {
  MECHANIC_MAP_DEFAULT_VIEW_STATE,
  MECHANIC_MAP_ZOOM,
  VehicleSheet,
  type MechanicMapViewState,
} from "@/widgets/mechanic/vehicles/map";
import styles from "./mechanic-vehicles-map-page.module.scss";

const MechanicMapView = dynamic(
  () =>
    import("@/widgets/mechanic/vehicles/map").then((mod) => mod.MechanicMapView),
  {
    ssr: false,
    loading: () => (
      <div className={styles.loading}>
        <div className={styles.spinner} />
      </div>
    ),
  },
);

export function MechanicVehiclesMapPage() {
  const t = useTranslations("mechanicVehiclesMap");
  const { setHeader } = useMechanicAppHeader();

  const user = useAppSelector(selectUser);
  const viewerRole = useAppSelector(selectFleetViewerRole) ?? user?.role ?? null;

  const vehicles = useAppSelector(selectFleetVehicles);
  const selectedId = useAppSelector(selectSelectedMechanicVehicleId);
  const selectedVehicle = useAppSelector(selectSelectedMechanicVehicle);

  const [viewState, setViewState] = useState<MechanicMapViewState>(
    MECHANIC_MAP_DEFAULT_VIEW_STATE,
  );
  const [filter, setFilter] = useState<FleetFilter>("all");

  useLayoutEffect(() => {
    setHeader({ title: null, left: null, right: null, hidden: true });
    return () =>
      setHeader({ title: null, left: null, right: null, hidden: false });
  }, [setHeader]);

  const visibleVehicles = useMemo(
    () =>
      applyFleetFilter(vehicles, filter).filter(
        (v) => v.latitude != null && v.longitude != null,
      ),
    [vehicles, filter],
  );

  const selectOnMap = useSelectVehicleOnMap(
    setViewState,
    MECHANIC_MAP_ZOOM.CAR_FOCUS,
  );
  useFocusSelectedVehicle(setViewState, MECHANIC_MAP_ZOOM.CAR_FOCUS);
  const closeSelected = useCloseSelectedVehicle();

  const handleMove = useCallback((evt: ViewStateChangeEvent) => {
    setViewState({
      latitude: evt.viewState.latitude,
      longitude: evt.viewState.longitude,
      zoom: evt.viewState.zoom,
    });
  }, []);

  const handleZoomIn = useCallback(() => {
    setViewState((p) => ({
      ...p,
      zoom: Math.min((p.zoom ?? MECHANIC_MAP_ZOOM.DEFAULT) + 1, MECHANIC_MAP_ZOOM.MAX),
    }));
  }, []);
  const handleZoomOut = useCallback(() => {
    setViewState((p) => ({
      ...p,
      zoom: Math.max((p.zoom ?? MECHANIC_MAP_ZOOM.DEFAULT) - 1, MECHANIC_MAP_ZOOM.MIN),
    }));
  }, []);
  const handleLocate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setViewState({
          latitude,
          longitude,
          zoom: MECHANIC_MAP_ZOOM.CAR_FOCUS,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
    );
  }, []);

  const handleClose = useCallback(() => {
    closeSelected();
  }, [closeSelected]);

  const token =
    process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN_MECHANIC_MAP ??
    process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ??
    "";

  if (!token) {
    return <div className={styles.error}>{t("apiKeyNotFound")}</div>;
  }

  const canStartInspection =
    viewerRole === "MECHANIC" &&
    selectedVehicle?.underInspection === true &&
    !selectedVehicle?.inspection?.inspectorId;

  return (
    <div className={styles.container}>
      <div className={styles.mapWrapper}>
        <MechanicMapView
          viewState={viewState}
          onMove={handleMove}
          vehicles={visibleVehicles}
          selectedId={selectedId}
          onVehicleClick={selectOnMap}
          mapboxAccessToken={token}
        />
        {selectedVehicle ? (
          <button
            type="button"
            className={styles.mapClickOverlay}
            onClick={handleClose}
            aria-label={t("closePanel")}
          />
        ) : null}
      </div>

      <FleetToolbar value={filter} onChange={setFilter} vehicles={vehicles} />
      {!selectedVehicle ? <FleetLegend /> : null}

      <ZoomControls
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onLocate={handleLocate}
      />

      {selectedVehicle ? (
        <VehicleSheet
          key={selectedVehicle.id}
          vehicle={selectedVehicle}
          onClose={handleClose}
          canStartInspection={canStartInspection}
        />
      ) : null}
    </div>
  );
}
