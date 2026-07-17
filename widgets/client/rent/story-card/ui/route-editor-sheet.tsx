"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import MapGL, {
  Layer,
  Marker,
  Source,
  type MapRef,
  type ViewStateChangeEvent,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { Check, Focus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  decodePolyline,
  ROUTE_COLOR_PRESETS,
  type CompassStyleId,
  type RouteSettings,
} from "@/entities/client/rent/story-card";
import { COMPASS_STYLE_URLS } from "@/features/client/rent/story-card";
import styles from "./route-editor-sheet.module.scss";

// Полноэкранный редактор карты — живая интерактивная mapbox-карта
// (pan/zoom/rotate доступны пальцами и мышкой) + слой полилайна как
// GeoJSON + маркеры на концах. Отдельно от CompassEditorSheet, чтобы
// туда не тащить route-специфичные штуки и SCSS.

interface EditorViewState {
  longitude: number;
  latitude: number;
  zoom: number;
  bearing: number;
  pitch: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  polyline: string;
  initialSettings: RouteSettings;
  accessToken: string;
  onConfirm: (settings: RouteSettings) => void;
}

// Считаем bounds полилайна: [[minLon, minLat], [maxLon, maxLat]].
function boundsOfPoints(pts: [number, number][]) {
  let minLon = pts[0][0];
  let maxLon = pts[0][0];
  let minLat = pts[0][1];
  let maxLat = pts[0][1];
  for (const [lon, lat] of pts) {
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return { minLon, minLat, maxLon, maxLat };
}

export function RouteEditorSheet({
  open,
  onClose,
  polyline,
  initialSettings,
  accessToken,
  onConfirm,
}: Props) {
  const t = useTranslations("clientRentStorySticker");
  const mapRef = useRef<MapRef | null>(null);

  const [settings, setSettings] = useState<RouteSettings>(initialSettings);
  const [busy, setBusy] = useState(false);

  // Точки полилайна: массив [lon, lat]. Декодируем один раз на смену
  // строки — декодер стоит достаточно, чтобы не гонять его на каждый
  // рендер контролов.
  const points = useMemo<[number, number][]>(
    () => (polyline ? decodePolyline(polyline) : []),
    [polyline],
  );
  const startCoord = points[0] ?? null;
  const endCoord = points[points.length - 1] ?? null;

  const bounds = useMemo(
    () => (points.length >= 2 ? boundsOfPoints(points) : null),
    [points],
  );

  // Начальный viewState — центр bounds. Реальный fit сделаем через
  // fitBounds на load, когда контейнер уже знает размеры.
  const [viewState, setViewState] = useState<EditorViewState>(() => {
    if (bounds) {
      return {
        longitude: (bounds.minLon + bounds.maxLon) / 2,
        latitude: (bounds.minLat + bounds.maxLat) / 2,
        zoom: 12,
        bearing: 0,
        pitch: 0,
      };
    }
    return { longitude: 76.9286, latitude: 43.222, zoom: 11, bearing: 0, pitch: 0 };
  });

  // При открытии — ресетим локальный стейт settings + фиттим камеру.
  useEffect(() => {
    if (!open) return;
    setSettings(initialSettings);
  }, [open, initialSettings]);

  // fitBounds после того, как карта загрузилась (или сразу, если уже
  // на месте). Дублируем при смене bounds — если поменялся polyline.
  const fitToRoute = useCallback(() => {
    const mapWrapper = mapRef.current;
    if (!mapWrapper || !bounds) return;
    const map = mapWrapper.getMap();
    const run = () => {
      map.fitBounds(
        [
          [bounds.minLon, bounds.minLat],
          [bounds.maxLon, bounds.maxLat],
        ],
        { padding: 40, duration: 500 },
      );
    };
    if (map.loaded()) run();
    else map.once("load", run);
  }, [bounds]);

  useEffect(() => {
    if (open) fitToRoute();
  }, [open, fitToRoute]);

  const onMapMove = useCallback((e: ViewStateChangeEvent) => {
    setViewState({
      longitude: e.viewState.longitude,
      latitude: e.viewState.latitude,
      zoom: e.viewState.zoom,
      bearing: e.viewState.bearing,
      pitch: e.viewState.pitch,
    });
  }, []);

  const patch = (p: Partial<RouteSettings>) =>
    setSettings((s) => ({ ...s, ...p }));

  const onDone = () => {
    setBusy(true);
    try {
      onConfirm(settings);
    } finally {
      setBusy(false);
    }
  };

  const currentStyle: CompassStyleId = settings.mapStyleId ?? "streets";
  const currentPath = settings.pathColor ?? ROUTE_COLOR_PRESETS[0];
  const currentStartPin = settings.startPinColor ?? ROUTE_COLOR_PRESETS[0];
  const currentEndPin = settings.endPinColor ?? ROUTE_COLOR_PRESETS[2];

  const geojson = useMemo(() => {
    if (points.length < 2) return null;
    return {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: points,
      },
    };
  }, [points]);

  if (!open) return null;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.sheet}>
        <div className={styles.header}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            aria-label={t("editor.routeSheet.cancel")}
          >
            <X size={20} strokeWidth={1.8} aria-hidden />
          </button>
          <div className={styles.title}>{t("editor.routeSheet.title")}</div>
          <button
            type="button"
            className={styles.iconBtnPrimary}
            onClick={onDone}
            disabled={busy}
            aria-label={t("editor.routeSheet.done")}
          >
            <Check size={20} strokeWidth={2} aria-hidden />
          </button>
        </div>

        {/* Интерактивная mapbox-карта */}
        <div className={styles.map}>
          <MapGL
            ref={mapRef}
            mapboxAccessToken={accessToken}
            {...viewState}
            onMove={onMapMove}
            mapStyle={COMPASS_STYLE_URLS[currentStyle]}
            attributionControl={false}
            dragRotate
            touchZoomRotate
            touchPitch
            style={{ width: "100%", height: "100%" }}
          >
            {geojson && (
              <Source id="route" type="geojson" data={geojson}>
                <Layer
                  id="route-line-shadow"
                  type="line"
                  layout={{
                    "line-join": "round",
                    "line-cap": "round",
                  }}
                  paint={{
                    "line-color": "rgba(0,0,0,0.55)",
                    "line-width": 10,
                  }}
                />
                <Layer
                  id="route-line"
                  type="line"
                  layout={{
                    "line-join": "round",
                    "line-cap": "round",
                  }}
                  paint={{
                    "line-color": currentPath,
                    "line-width": 6,
                  }}
                />
              </Source>
            )}
            {startCoord && (
              <Marker longitude={startCoord[0]} latitude={startCoord[1]}>
                <div
                  aria-hidden
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: currentStartPin,
                    border: "3px solid #fff",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.4)",
                  }}
                />
              </Marker>
            )}
            {endCoord && (
              <Marker longitude={endCoord[0]} latitude={endCoord[1]}>
                <div
                  aria-hidden
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: currentEndPin,
                    border: "3px solid #fff",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.4)",
                  }}
                />
              </Marker>
            )}
          </MapGL>
          {bounds && (
            <button
              type="button"
              className={styles.fitBtn}
              onClick={fitToRoute}
              aria-label={t("editor.routeSheet.fit")}
              title={t("editor.routeSheet.fit")}
            >
              <Focus size={18} strokeWidth={2} aria-hidden />
            </button>
          )}
        </div>

        <div className={styles.controls}>
          {/* Стиль карты */}
          <div className={styles.section}>
            <div className={styles.sectionLabel}>
              {t("editor.routeSheet.mapStyle")}
            </div>
            <div className={styles.row}>
              {(["dark", "light", "streets", "satellite"] as const).map((id) => {
                const active = id === currentStyle;
                return (
                  <button
                    key={id}
                    type="button"
                    className={styles.chip}
                    data-active={active ? "true" : "false"}
                    onClick={() => patch({ mapStyleId: id })}
                  >
                    {t(`compassStyle.${id}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Цвет полилайна */}
          <div className={styles.section}>
            <div className={styles.sectionLabel}>
              {t("editor.routeSheet.pathColor")}
            </div>
            <div className={styles.row}>
              {ROUTE_COLOR_PRESETS.map((color) => {
                const active = color === currentPath;
                return (
                  <button
                    key={color}
                    type="button"
                    className={styles.colorSwatch}
                    style={{ background: color }}
                    data-active={active ? "true" : "false"}
                    onClick={() => patch({ pathColor: color })}
                    aria-label={color}
                    title={color}
                  />
                );
              })}
            </div>
          </div>

          {/* Цвет пина старта */}
          <div className={styles.section}>
            <div className={styles.sectionLabel}>
              {t("editor.routeSheet.startPinColor")}
            </div>
            <div className={styles.row}>
              {ROUTE_COLOR_PRESETS.map((color) => {
                const active = color === currentStartPin;
                return (
                  <button
                    key={color}
                    type="button"
                    className={styles.colorSwatch}
                    style={{ background: color }}
                    data-active={active ? "true" : "false"}
                    onClick={() => patch({ startPinColor: color })}
                    aria-label={color}
                    title={color}
                  />
                );
              })}
            </div>
          </div>

          {/* Цвет пина финиша */}
          <div className={styles.section}>
            <div className={styles.sectionLabel}>
              {t("editor.routeSheet.endPinColor")}
            </div>
            <div className={styles.row}>
              {ROUTE_COLOR_PRESETS.map((color) => {
                const active = color === currentEndPin;
                return (
                  <button
                    key={color}
                    type="button"
                    className={styles.colorSwatch}
                    style={{ background: color }}
                    data-active={active ? "true" : "false"}
                    onClick={() => patch({ endPinColor: color })}
                    aria-label={color}
                    title={color}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
