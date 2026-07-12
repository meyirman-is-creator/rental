"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ViewStateChangeEvent } from "react-map-gl/mapbox";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { useClientGeolocation } from "@/shared/lib/geolocation";
import { selectUser } from "@/entities/auth/session";
import {
  selectFleetVehicles,
  selectFleetViewerRole,
  selectSelectedMechanicVehicle,
  selectSelectedMechanicVehicleId,
  setSelectedMechanicVehicleId,
} from "@/entities/mechanic/vehicle";
import {
  DrawRouteButton,
  DrawRouteResult,
  DrawRouteStatus,
  FindNearestFab,
  FindNearestPicker,
  FindNearestResult,
  FindNearestStatus,
  FleetLegend,
  FleetToolbar,
  ZoomControls,
  applyFleetFilter,
  useCloseSelectedVehicle,
  useDrawRoute,
  useFindNearest,
  useFocusSelectedVehicle,
  useSelectVehicleOnMap,
  type FleetFilter,
} from "@/features/mechanic/vehicles/map";
import { useAcceptInspection } from "@/features/mechanic/vehicles/list/accept-inspection/hooks/use-accept-inspection";
import {
  MECHANIC_MAP_DEFAULT_VIEW_STATE,
  MECHANIC_MAP_ZOOM,
  RouteOverlay,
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
  const tDr = useTranslations("mechanicVehiclesMap.drawRoute");
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const handoffAction = searchParams?.get("action") ?? null;
  const focusKind = searchParams?.get("focus") ?? null;
  const focusLat = searchParams?.get("lat");
  const focusLng = searchParams?.get("lng");
  const { setHeader } = useMechanicAppHeader();

  const user = useAppSelector(selectUser);
  // viewerRole может прийти из двух источников с разным регистром:
  //   1) selectFleetViewerRole — поле `viewer_role` из ответа
  //      `/mechanic/fleet`; бэк отдаёт в верхнем регистре в WS-снимках,
  //      но в REST-ответе наблюдается нижний регистр.
  //   2) user.role из `/auth/me` — `"mechanic"` (lowercase).
  // Раньше делали `?? user.role.toUpperCase()` — но `??` срабатывал
  // только при `null/undefined`, а `selectFleetViewerRole` возвращал
  // `"mechanic"` (truthy) и проваливал условие. Теперь явно норму-
  // ализуем оба источника к верхнему регистру.
  const rawViewerRole =
    useAppSelector(selectFleetViewerRole) ?? user?.role ?? null;
  const viewerRole = rawViewerRole
    ? (String(rawViewerRole).toUpperCase() as typeof rawViewerRole)
    : null;

  const vehicles = useAppSelector(selectFleetVehicles);
  const selectedId = useAppSelector(selectSelectedMechanicVehicleId);
  const selectedVehicle = useAppSelector(selectSelectedMechanicVehicle);

  const [viewState, setViewState] = useState<MechanicMapViewState>(
    MECHANIC_MAP_DEFAULT_VIEW_STATE,
  );
  const [filter, setFilter] = useState<FleetFilter>("all");
  const [showLabels, setShowLabels] = useState(true);
  const handleToggleLabels = useCallback(() => {
    setShowLabels((s) => !s);
  }, []);

  // Геолокацию не запрашиваем автоматически — разрешение всплывает только
  // при клике на кнопку «Моё местоположение» в ZoomControls (симметрично
  // клиентской карте). Если разрешение уже было выдано и координаты в
  // useClientGeolocation закэшированы, точка появится сразу; иначе
  // остаётся null до первого клика.
  const { state: geoState, request: requestGeo } = useClientGeolocation(false);
  const userPosition = useMemo(
    () =>
      geoState.status === "ready"
        ? { longitude: geoState.coords[0], latitude: geoState.coords[1] }
        : null,
    [geoState],
  );

  const findNearest = useFindNearest(vehicles);
  const {
    state: drawRouteState,
    start: drawRouteStart,
    reset: drawRouteReset,
  } = useDrawRoute();

  const nearestName = useMemo(() => {
    const s = findNearest.state;
    if (s.stage !== "ready") return null;
    return vehicles.find((v) => v.id === s.nearest.id)?.name ?? null;
  }, [findNearest.state, vehicles]);

  const selectedCarCoord = useMemo<[number, number] | null>(() => {
    if (
      !selectedVehicle ||
      selectedVehicle.latitude == null ||
      selectedVehicle.longitude == null
    ) {
      return null;
    }
    return [selectedVehicle.longitude, selectedVehicle.latitude];
  }, [selectedVehicle]);

  // Сбрасываем draw-route при смене выбранной машины или закрытии sheet
  useEffect(() => {
    if (!selectedId) drawRouteReset();
  }, [selectedId, drawRouteReset]);

  // Авто-старт draw-route при заходе с /list через ?vehicle=...&action=draw-route
  const autoRouteFiredRef = useRef(false);
  useEffect(() => {
    if (handoffAction !== "draw-route") return;
    if (autoRouteFiredRef.current) return;
    if (!selectedCarCoord) return;
    autoRouteFiredRef.current = true;
    void drawRouteStart(selectedCarCoord);
    // подчищаем URL, чтобы рефреш не дернул автостарт повторно
    const url = new URL(window.location.href);
    url.searchParams.delete("action");
    router.replace(url.pathname + (url.search || ""));
  }, [handoffAction, selectedCarCoord, drawRouteStart, router]);

  // Заход с /delivery «Точка доставки» — центрируем камеру на координате доставки
  const focusFiredRef = useRef(false);
  useEffect(() => {
    if (focusKind !== "delivery") return;
    if (focusFiredRef.current) return;
    const lat = focusLat != null ? Number(focusLat) : NaN;
    const lng = focusLng != null ? Number(focusLng) : NaN;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    focusFiredRef.current = true;
    setViewState({ latitude: lat, longitude: lng, zoom: MECHANIC_MAP_ZOOM.CAR_FOCUS });
    const url = new URL(window.location.href);
    url.searchParams.delete("focus");
    url.searchParams.delete("lat");
    url.searchParams.delete("lng");
    router.replace(url.pathname + (url.search || ""));
  }, [focusKind, focusLat, focusLng, router]);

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
  // При клике: если координаты уже готовы (permission granted раньше) —
  // центрируем карту сразу. Иначе просим разрешение через useClientGeolocation;
  // ниже useEffect подхватит новое `ready` и центрирует.
  const centerOnUserRef = useRef(false);
  const handleLocate = useCallback(() => {
    if (geoState.status === "ready") {
      const [longitude, latitude] = geoState.coords;
      setViewState({
        latitude,
        longitude,
        zoom: MECHANIC_MAP_ZOOM.CAR_FOCUS,
      });
      return;
    }
    centerOnUserRef.current = true;
    requestGeo();
  }, [geoState, requestGeo]);

  useEffect(() => {
    if (geoState.status !== "ready") return;
    if (!centerOnUserRef.current) return;
    centerOnUserRef.current = false;
    const [longitude, latitude] = geoState.coords;
    setViewState({
      latitude,
      longitude,
      zoom: MECHANIC_MAP_ZOOM.CAR_FOCUS,
    });
  }, [geoState]);
  const handleReload = useCallback(() => {
    if (typeof window !== "undefined") window.location.reload();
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

  // Кнопка «Принять на осмотр» (CTA в body + sticky-footer) показывается
  // для любой машины со статусом «Требует осмотра», просматриваемой
  // механиком. Раньше дополнительно проверяли `!inspection?.inspectorId`
  // — но это поле часто заполнено legacy-данными даже на PENDING'е
  // (последний инспектор), из-за чего кнопка пряталась на машинах,
  // которые реально ждут механика. Статус-канон `requires_inspection`
  // — единственный авторитетный сигнал. `acceptDisabled` ниже отвечает
  // за случай, когда у механика уже идёт собственный осмотр.
  const canStartInspection =
    viewerRole === "MECHANIC" &&
    (selectedVehicle?.statusLabelKey === "requires_inspection" ||
      selectedVehicle?.underInspection === true);

  // Accept-инспекции из bottom-sheet: тот же поток, что и в карточке
  // списка машин — после успеха pushает на /mechanic/inspection/{id}.
  const acceptInspection = useAcceptInspection();
  const handleAcceptFromSheet = useCallback(() => {
    if (!selectedVehicle) return;
    void acceptInspection.accept(selectedVehicle.id);
  }, [acceptInspection, selectedVehicle]);

  const findStage = findNearest.state.stage;
  const drawStage = drawRouteState.stage;
  const showFab =
    !selectedVehicle &&
    (findStage === "idle" || findStage === "error") &&
    drawStage === "idle";

  const handleOpenCar = () => {
    if (findNearest.state.stage !== "ready") return;
    dispatch(setSelectedMechanicVehicleId(findNearest.state.nearest.id));
  };

  const handleDrawRouteStart = () => {
    if (!selectedCarCoord) return;
    // Гасим параллельный сценарий, чтобы линия была одна
    findNearest.reset();
    void drawRouteStart(selectedCarCoord);
  };

  const handleFindNearestOpen = () => {
    drawRouteReset();
    findNearest.open();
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

  let drawErrorMessage: string | null = null;
  if (drawRouteState.stage === "error") {
    drawErrorMessage =
      drawRouteState.kind === "geo"
        ? tDr("errors.geoDenied")
        : tDr("errors.network");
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
          userPosition={userPosition}
          showLabels={showLabels}
        >
          {findNearest.state.stage === "ready" ? (
            <RouteOverlay
              geometry={findNearest.state.route.geometry}
              client={findNearest.state.client}
            />
          ) : null}
          {drawRouteState.stage === "ready" ? (
            <RouteOverlay
              geometry={drawRouteState.route.geometry}
              client={drawRouteState.client}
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
        onReload={handleReload}
        showLabels={showLabels}
        onToggleLabels={handleToggleLabels}
      />

      {showFab ? <FindNearestFab onClick={handleFindNearestOpen} /> : null}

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

      {drawStage === "locating" ? (
        <DrawRouteStatus
          message={tDr("status.locating")}
          variant="loading"
          onCancel={drawRouteReset}
        />
      ) : null}
      {drawStage === "routing" ? (
        <DrawRouteStatus
          message={tDr("status.routing")}
          variant="loading"
          onCancel={drawRouteReset}
        />
      ) : null}
      {drawStage === "error" && drawErrorMessage ? (
        <DrawRouteStatus
          message={drawErrorMessage}
          variant="error"
          onCancel={drawRouteReset}
        />
      ) : null}
      {drawRouteState.stage === "ready" ? (
        <DrawRouteResult
          route={drawRouteState.route}
          onClose={drawRouteReset}
        />
      ) : null}

      {selectedVehicle ? (
        <VehicleSheet
          key={selectedVehicle.id}
          vehicle={selectedVehicle}
          onClose={handleClose}
          canStartInspection={canStartInspection}
          onStartInspection={handleAcceptFromSheet}
          acceptDisabled={!!user?.activeInspection?.id}
          extraAction={
            <DrawRouteButton
              onClick={handleDrawRouteStart}
              disabled={!selectedCarCoord}
              busy={drawStage === "locating" || drawStage === "routing"}
            />
          }
        />
      ) : null}
    </div>
  );
}
