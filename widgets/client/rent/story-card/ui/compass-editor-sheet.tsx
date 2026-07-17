"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import MapGL, {
  type MapRef,
  type ViewStateChangeEvent,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import {
  Check,
  Circle,
  Navigation,
  RotateCcw,
  Triangle,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  COMPASS_ARROW_SHAPES,
  COMPASS_COLOR_PRESETS,
  COMPASS_STYLE_IDS,
  type CompassArrowShape,
  type CompassSettings,
  type CompassStyleId,
} from "@/entities/client/rent/story-card";
import { COMPASS_STYLE_URLS } from "@/features/client/rent/story-card";
import { CompassPreviewOverlay } from "./compass-preview-overlay";
import styles from "./compass-editor-sheet.module.scss";

// Полноэкранный редактор компаса. Карта — controlled по viewState, что
// даёт двустороннюю синхронизацию:
//   • pinch/двумя пальцами rotate на карте → onMove обновляет bearing в
//     стейте → слайдер поворота двигается
//   • движение слайдера → viewState обновляется → карта поворачивается
// Мобильный юзер может и двумя пальцами, и слайдером; десктопный —
// только слайдером (на мыши rotate неудобен).
//
// preserveDrawingBuffer:true — иначе toDataURL прозрачный квадрат.
// if (!open) return null — не создаём WebGL-контекст пока шторка закрыта.

interface Props {
  open: boolean;
  onClose: () => void;
  lon: number;
  lat: number;
  initialStyleId: CompassStyleId;
  initialSettings: CompassSettings;
  accessToken: string;
  onConfirm: (result: {
    dataUrl: string;
    styleId: CompassStyleId;
    settings: CompassSettings;
  }) => void;
}

const ARROW_ICONS: Record<CompassArrowShape, LucideIcon> = {
  needle: Navigation,
  triangle: Triangle,
  dot: Circle,
};

interface EditorViewState {
  longitude: number;
  latitude: number;
  zoom: number;
  bearing: number;
  pitch: number;
}

export function CompassEditorSheet({
  open,
  onClose,
  lon,
  lat,
  initialStyleId,
  initialSettings,
  accessToken,
  onConfirm,
}: Props) {
  const t = useTranslations("clientRentStorySticker");
  const [styleId, setStyleId] = useState<CompassStyleId>(initialStyleId);
  const [settings, setSettings] = useState<CompassSettings>(initialSettings);
  const [viewState, setViewState] = useState<EditorViewState>({
    longitude: lon,
    latitude: lat,
    zoom: 15,
    bearing: 0,
    pitch: 0,
  });
  const mapRef = useRef<MapRef | null>(null);
  const [busy, setBusy] = useState(false);

  // Сброс к initial при каждом открытии — предыдущая незакоммиченная
  // правка не должна всплывать в новом открытии.
  useEffect(() => {
    if (open) {
      setStyleId(initialStyleId);
      setSettings(initialSettings);
      setViewState({
        longitude: lon,
        latitude: lat,
        zoom: 15,
        bearing: 0,
        pitch: 0,
      });
    }
  }, [open, initialStyleId, initialSettings, lon, lat]);

  const onMapMove = useCallback((e: ViewStateChangeEvent) => {
    // Синхронизируем стейт — при жестах rotate/zoom/pan слайдер поворота
    // и остальные контролы (если появятся) будут отражать реальность.
    setViewState({
      longitude: e.viewState.longitude,
      latitude: e.viewState.latitude,
      zoom: e.viewState.zoom,
      bearing: e.viewState.bearing,
      pitch: e.viewState.pitch,
    });
  }, []);

  const onDone = useCallback(() => {
    const mapWrapper = mapRef.current;
    if (!mapWrapper) return;
    const map = mapWrapper.getMap();
    setBusy(true);

    const grab = () => {
      try {
        const dataUrl = map.getCanvas().toDataURL("image/png");
        onConfirm({ dataUrl, styleId, settings });
      } finally {
        setBusy(false);
      }
    };

    if (map.loaded() && map.isStyleLoaded()) {
      grab();
    } else {
      map.once("idle", grab);
    }
  }, [onConfirm, styleId, settings]);

  const patchSettings = (patch: Partial<CompassSettings>) =>
    setSettings((s) => ({ ...s, ...patch }));

  // Нормализуем bearing в [0..360) для слайдера — mapbox может отдавать
  // отрицательные / >360.
  const normalizedBearing = ((viewState.bearing % 360) + 360) % 360;

  const setBearing = (b: number) =>
    setViewState((v) => ({ ...v, bearing: b }));

  if (!open) return null;

  const currentArrowShape = settings.arrowShape ?? "needle";
  const currentArrowColor = settings.arrowColor ?? COMPASS_COLOR_PRESETS[0];
  const currentRingColor = settings.ringColor ?? "rgba(255,255,255,0.18)";
  const showLetters = settings.showLetters ?? true;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.sheet}>
        <div className={styles.header}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            aria-label={t("editor.compassSheet.cancel")}
          >
            <X size={20} strokeWidth={1.8} aria-hidden />
          </button>
          <div className={styles.title}>{t("editor.compassSheet.title")}</div>
          <button
            type="button"
            className={styles.iconBtnPrimary}
            onClick={onDone}
            disabled={busy}
            aria-label={t("editor.compassSheet.done")}
          >
            <Check size={20} strokeWidth={2} aria-hidden />
          </button>
        </div>

        <div className={styles.mapWrap}>
          <MapGL
            ref={mapRef}
            mapboxAccessToken={accessToken}
            {...viewState}
            onMove={onMapMove}
            mapStyle={COMPASS_STYLE_URLS[styleId]}
            preserveDrawingBuffer
            attributionControl={false}
            dragRotate
            touchZoomRotate
            touchPitch
            style={{ width: "100%", height: "100%" }}
          />
          <CompassPreviewOverlay settings={settings} bearing={viewState.bearing} />
        </div>

        <div className={styles.controls}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionLabel}>
                {t("editor.compassSheet.rotation")}
              </div>
              <div className={styles.rotationValue}>
                {Math.round(normalizedBearing)}°
              </div>
              <button
                type="button"
                className={styles.rotationReset}
                onClick={() => setBearing(0)}
                aria-label={t("editor.compassSheet.rotationReset")}
                title={t("editor.compassSheet.rotationReset")}
              >
                <RotateCcw size={14} strokeWidth={2} aria-hidden />
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={normalizedBearing}
              onChange={(e) => setBearing(Number(e.target.value))}
              className={styles.rotationSlider}
              aria-label={t("editor.compassSheet.rotation")}
            />
          </div>

          <div className={styles.section}>
            <div className={styles.sectionLabel}>
              {t("editor.compassSheet.mapStyle")}
            </div>
            <div className={styles.row}>
              {COMPASS_STYLE_IDS.map((id) => {
                const active = id === styleId;
                return (
                  <button
                    key={id}
                    type="button"
                    className={styles.chip}
                    data-active={active ? "true" : "false"}
                    onClick={() => setStyleId(id)}
                  >
                    {t(`compassStyle.${id}`)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionLabel}>
              {t("editor.compassSheet.arrowShape")}
            </div>
            <div className={styles.row}>
              {COMPASS_ARROW_SHAPES.map((shape) => {
                const active = shape === currentArrowShape;
                const Icon = ARROW_ICONS[shape];
                return (
                  <button
                    key={shape}
                    type="button"
                    className={styles.iconChip}
                    data-active={active ? "true" : "false"}
                    onClick={() => patchSettings({ arrowShape: shape })}
                    aria-label={t(`editor.compassSheet.arrow.${shape}`)}
                    title={t(`editor.compassSheet.arrow.${shape}`)}
                  >
                    <Icon size={20} strokeWidth={2} aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionLabel}>
              {t("editor.compassSheet.arrowColor")}
            </div>
            <div className={styles.row}>
              {COMPASS_COLOR_PRESETS.map((color) => {
                const active = color === currentArrowColor;
                return (
                  <button
                    key={color}
                    type="button"
                    className={styles.colorSwatch}
                    style={{ background: color }}
                    data-active={active ? "true" : "false"}
                    onClick={() => patchSettings({ arrowColor: color })}
                    aria-label={color}
                    title={color}
                  />
                );
              })}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionLabel}>
              {t("editor.compassSheet.ringColor")}
            </div>
            <div className={styles.row}>
              {COMPASS_COLOR_PRESETS.map((color) => {
                const active = color === currentRingColor;
                return (
                  <button
                    key={color}
                    type="button"
                    className={styles.colorSwatch}
                    style={{ background: color }}
                    data-active={active ? "true" : "false"}
                    onClick={() => patchSettings({ ringColor: color })}
                    aria-label={color}
                    title={color}
                  />
                );
              })}
            </div>
          </div>

          <div className={styles.section}>
            <label className={styles.toggleLabel}>
              <input
                type="checkbox"
                checked={showLetters}
                onChange={(e) =>
                  patchSettings({ showLetters: e.target.checked })
                }
              />
              <span>{t("editor.compassSheet.showLetters")}</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
