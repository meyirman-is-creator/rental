"use client";

import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type { ViewStateChangeEvent } from "react-map-gl/mapbox";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  selectFleetVehicles,
  selectFleetViewerRole,
  selectSelectedMechanicVehicle,
  selectSelectedMechanicVehicleId,
  setSelectedMechanicVehicleId,
} from "@/entities/mechanic/vehicle";
import {
  FindNearestFab,
  FindNearestPicker,
  FindNearestResult,
  FindNearestStatus,
  FleetLegend,
  FleetToolbar,
  ZoomControls,
  applyFleetFilter,
  useCloseSelectedVehicle,
  useFindNearest,
  useFocusSelectedVehicle,
  useSelectVehicleOnMap,
  type FleetFilter,
} from "@/features/mechanic/vehicles/map";
import {
  MECHANIC_MAP_DEFAULT_VIEW_STATE,
  MECHANIC_MAP_ZOOM,
  NearestRouteLayer,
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
  const tFn = useTranslations("mechanicVehiclesMap.findNearest");
  const dispatch = useAppDispatch();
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

  const findNearest = useFindNearest(vehicles);
  const nearestName = useMemo(() => {
    const s = findNearest.state;
    if (s.stage !== "ready") return null;
    return vehicles.find((v) => v.id === s.nearest.id)?.name ?? null;
  }, [findNearest.state, vehicles]);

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

  const findStage = findNearest.state.stage;
  const showFab =
    !selectedVehicle &&
    (findStage === "idle" || findStage === "error");

  const handleOpenCar = () => {
    if (findNearest.state.stage !== "ready") return;
    dispatch(setSelectedMechanicVehicleId(findNearest.state.nearest.id));
  };

  let errorMessage: string | null = null;
  if (findNearest.state.stage === "error") {
    if (findNearest.state.kind === "geo") {
      errorMessage = tFn("errors.geoDenied");
    } else if (findNearest.state.kind === "empty") {
      errorMessage = tFn("errors.empty");
    } else {
      errorMessage = tFn("errors.network");
    }
  }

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
        >
          {findNearest.state.stage === "ready" ? (
            <NearestRouteLayer
              geometry={findNearest.state.route.geometry}
              client={findNearest.state.client}
            />
          ) : null}
        </MechanicMapView>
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

      {showFab ? <FindNearestFab onClick={findNearest.open} /> : null}

      {findStage === "picking" ? (
        <FindNearestPicker
          busy={false}
          onCancel={findNearest.cancel}
          onSearch={findNearest.search}
        />
      ) : null}

      {findStage === "locating" ? (
        <FindNearestStatus
          message={tFn("status.locating")}
          variant="loading"
          onCancel={findNearest.cancel}
        />
      ) : null}
      {findStage === "matching" ? (
        <FindNearestStatus
          message={tFn("status.matching")}
          variant="loading"
          onCancel={findNearest.cancel}
        />
      ) : null}
      {findStage === "routing" ? (
        <FindNearestStatus
          message={tFn("status.routing")}
          variant="loading"
          onCancel={findNearest.cancel}
        />
      ) : null}
      {findStage === "error" && errorMessage ? (
        <FindNearestStatus
          message={errorMessage}
          variant="error"
          onCancel={findNearest.reset}
        />
      ) : null}

      {findNearest.state.stage === "ready" && !selectedVehicle ? (
        <FindNearestResult
          nearest={findNearest.state.nearest}
          route={findNearest.state.route}
          vehicleName={nearestName}
          onOpenCar={handleOpenCar}
          onReset={findNearest.reset}
        />
      ) : null}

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
