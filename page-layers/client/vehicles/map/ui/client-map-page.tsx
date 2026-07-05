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
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { useClientGeolocation } from "@/shared/lib/geolocation";
import {
  selectShowcaseVehicles,
  setSelectedCar,
  selectSelectedCar,
  useShowcaseWithPositions,
  carStatusBucket,
} from "@/entities/client/vehicle";
import { selectUser } from "@/entities/auth/session";
import { useSelectVehicleOnMap } from "@/features/client/vehicles/map/select-on-map";
import type { ClientMapViewState } from "@/features/client/map/lib/map-view-state";
import { Plus, Minus, LocateFixed, RefreshCw, Info, X } from "lucide-react";
import { SiWhatsapp } from "@icons-pack/react-simple-icons";
import styles from "./client-map-page.module.scss";
import { ClientVehicleDetailSheet } from "@/widgets/client/vehicles/detail";

// ─── Zoom constraints ───────────────────────────────────────────
const ZOOM = { MIN: 10, MAX: 18, DEFAULT: 13, CAR_FOCUS: 15 } as const;

// WhatsApp менеджера — из features/client/common/status-banner/lib/types.
const WHATSAPP_MANAGER_URL = "https://wa.me/77066070006";

// LocalStorage-ключ для «легенда свёрнута?» — по аналогии с
// features/mechanic/vehicles/map/fleet-legend. Дефолт — открыта.
const LEGEND_STORAGE_KEY = "azv:client:map-legend-open";

function readLegendOpen(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const v = window.localStorage.getItem(LEGEND_STORAGE_KEY);
    if (v === null) return true;
    return v === "1";
  } catch {
    return true;
  }
}

function persistLegendOpen(value: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LEGEND_STORAGE_KEY, value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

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
  const t = useTranslations("clientMap");
  const tCommon = useTranslations("common");
  const { setHeader } = useClientAppHeader();
  const [isMounted, setIsMounted] = useState(false);

  // Legend collapsed/expanded. SSR-safe default = true; после гидратации
  // читаем сохранённое значение из localStorage.
  const [legendOpen, setLegendOpen] = useState<boolean>(true);
  useEffect(() => {
    Promise.resolve().then(() => setLegendOpen(readLegendOpen()));
  }, []);
  const toggleLegend = useCallback((next: boolean) => {
    setLegendOpen(next);
    persistLegendOpen(next);
  }, []);

  useLayoutEffect(() => {
    setHeader({ title: tCommon("nav.map"), left: <></>, right: <></> });
    return () => setHeader({ title: null, left: null, right: null });
  }, [tCommon, setHeader]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const vehicles = useAppSelector(selectShowcaseVehicles);
  // Активная аренда клиента — приходит в /me как активный `active_rental`.
  // Бэк уже сжимает витрину и WS до одной машины, но фронт-фильтр по-прежнему
  // рубит «не FREE», и своя арендованная машина (обычно RESERVED / IN_USE)
  // просто не попадает в `validCars`. Пропускаем её мимо фильтра.
  const user = useAppSelector(selectUser);
  const activeRental = user?.activeRental ?? null;
  const myRentalPlate = activeRental?.carPlateNumber ?? null;
  const validCars = useMemo(
    () =>
      vehicles.filter((c) => {
        if (c.latitude == null || c.longitude == null) return false;
        if (c.show_on_client_map === false) return false;
        const isMine =
          myRentalPlate != null && c.plate_number === myRentalPlate;
        if (isMine) return true;
        return carStatusBucket(c.status) === "free";
      }),
    [vehicles, myRentalPlate],
  );
  const myRentalCar = useMemo(
    () =>
      myRentalPlate
        ? vehicles.find((c) => c.plate_number === myRentalPlate) ?? null
        : null,
    [vehicles, myRentalPlate],
  );

  const [viewState, setViewState] = useState<ClientMapViewState>(INITIAL_VIEW);

  const handleCarClick = useSelectVehicleOnMap(setViewState, ZOOM.CAR_FOCUS);

  const [userPosition, setUserPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // Геолокацию запрашиваем только по клику на кнопку «Моё местоположение» —
  // разрешение браузера не должно всплывать при заходе на карту.
  const { state: geoState, request: requestGeo } = useClientGeolocation(false);
  useEffect(() => {
    if (geoState.status !== "ready") return;
    const [lng, lat] = geoState.coords;
    setUserPosition((prev) =>
      prev && prev.lat === lat && prev.lng === lng ? prev : { lat, lng },
    );
  }, [geoState]);

  const handleMove = useCallback((evt: ViewStateChangeEvent) => {
    setViewState(evt.viewState);
  }, []);

  const handleCloseSheet = useCallback(() => {
    dispatch(setSelectedCar(null));
  }, [dispatch]);

  // При клике на «Моё местоположение» запускаем запрос. Если разрешение уже
  // было выдано в этой сессии — браузер вернёт координаты без повторного
  // диалога. Центрирование карты делает эффект ниже.
  const centerOnUserRef = React.useRef(false);
  const handleMyLocation = useCallback(() => {
    centerOnUserRef.current = true;
    requestGeo();
  }, [requestGeo]);

  useEffect(() => {
    if (geoState.status !== "ready") return;
    if (!centerOnUserRef.current) return;
    centerOnUserRef.current = false;
    const [lng, lat] = geoState.coords;
    setViewState((prev) => ({
      ...prev,
      longitude: lng,
      latitude: lat,
      zoom: ZOOM.CAR_FOCUS,
    }));
  }, [geoState]);

  const handleReload = useCallback(() => {
    if (typeof window !== "undefined") window.location.reload();
  }, []);

  const [sheetExpanded, setSheetExpanded] = useState(false);
  const handleExpandToggle = useCallback(() => {
    setSheetExpanded((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!selectedCar) setSheetExpanded(false);
  }, [selectedCar]);

  // Автоселект своей арендованной машины: как только она подгружена и юзер
  // ничего сам не выбрал — открываем bottom-sheet на ней. Один раз за сессию
  // (пока не сменит выбор руками).
  const autoSelectedRef = React.useRef<string | null>(null);
  useEffect(() => {
    if (!myRentalCar) return;
    if (autoSelectedRef.current === myRentalCar.id) return;
    if (selectedCar && selectedCar.id !== myRentalCar.id) return;
    autoSelectedRef.current = myRentalCar.id;
    dispatch(setSelectedCar(myRentalCar));
  }, [myRentalCar, selectedCar, dispatch]);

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
        <button
          type="button"
          className={styles.geoBtn}
          onClick={handleReload}
          aria-label={t("reload")}
          title={t("reload")}
        >
          <RefreshCw size={20} strokeWidth={2} aria-hidden />
        </button>
      </div>

      {!selectedCar && !legendOpen && (
        <button
          type="button"
          className={styles.legendBubble}
          onClick={() => toggleLegend(true)}
          aria-label={t("legend.open")}
          title={t("legend.open")}
        >
          <Info size={18} strokeWidth={2} aria-hidden />
        </button>
      )}

      {!selectedCar && legendOpen && (
        <div
          className={styles.legend}
          role="group"
          aria-label={t("legend.title")}
        >
          <button
            type="button"
            className={styles.legendCloseBtn}
            onClick={() => toggleLegend(false)}
            aria-label={t("legend.close")}
            title={t("legend.close")}
          >
            <X size={14} strokeWidth={2.5} aria-hidden />
          </button>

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
          <div className={styles.legendNoteRow}>
            <p className={styles.legendNote}>{t("legend.outsideZoneNote")}</p>
            <a
              className={styles.legendWhatsappBtn}
              href={WHATSAPP_MANAGER_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("legend.whatsappAria")}
              title={t("legend.whatsappAria")}
            >
              <SiWhatsapp size={18} aria-hidden />
            </a>
          </div>
        </div>
      )}

      {selectedCar && (
        <ClientVehicleDetailSheet
          car={selectedCar}
          onClose={handleCloseSheet}
          expanded={sheetExpanded}
          onExpandToggle={handleExpandToggle}
          isMyRental={
            myRentalPlate != null && selectedCar.plate_number === myRentalPlate
          }
          hasActiveRental={activeRental != null}
        />
      )}
    </div>
  );
}
