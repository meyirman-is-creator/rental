"use client";

import React, { useMemo, useRef } from "react";
import {
  STORY_CANVAS_HEIGHT,
  STORY_CANVAS_WIDTH,
  type StoryCanvasWidgetData,
  type StoryPhoto,
  type WidgetPlacement,
} from "@/entities/client/rent/story-card";
import type { PhotoTransform } from "@/features/client/rent/story-card";
import { CompassWidget } from "./widgets/compass-widget";
import { HeroSpeedWidget } from "./widgets/hero-speed-widget";
import { LogoWidget } from "./widgets/logo-widget";
import { RouteWidget } from "./widgets/route-widget";
import { SpecsRowWidget } from "./widgets/specs-row-widget";
import {
  AvgSpeedPill,
  DistancePill,
  DurationPill,
  WeatherPill,
} from "./widgets/stat-card-widget";
import { WidgetSlot } from "./widget-slot";
import styles from "./story-canvas.module.scss";

// Единый компонент карточки. Два режима:
//   - preview: снаружи задаётся previewWidth, канва внутри — натуральные
//     1080×1920, но масштабируется CSS transform: scale(previewWidth/1080)
//     с origin top-left. В preview включён drag виджетов + pan/pinch фото.
//   - render: канва рендерится офскрин (position: fixed; left: -99999px)
//     в натуральных 1080×1920, без transform, без pointer-обработчиков.
//     html-to-image снимает узел как есть.
//
// Один компонент = один источник правды. Все внутренние размеры — px от
// 1080×1920, позиции виджетов — % от канвы. photoTransform хранится
// снаружи (StoryEditor), сюда приходит как готовый объект.

export interface StoryCanvasProps {
  mode: "preview" | "render";
  photo: StoryPhoto | null;
  widgets: WidgetPlacement[];
  data: StoryCanvasWidgetData;
  labels: StoryCanvasLabels;
  previewWidth?: number;
  renderRef?: React.RefObject<HTMLDivElement | null>;
  onWidgetMove?: (id: string, xPct: number, yPct: number) => void;
  onWidgetScale?: (id: string, scale: number) => void;
  /** Тап по виджету без drag (для цикла фона логотипа и т.п.). */
  onWidgetTap?: (id: string, kind: WidgetPlacement["kind"]) => void;
  /** Трансформация фото-фона (scale + смещение в % от размеров канвы). */
  photoTransform: PhotoTransform;
  /** Pointer handlers для фото-фона (pan/pinch). В render — undefined. */
  photoInteractive?: {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
  };
}

/** i18n-строки для «глупых» виджетов — они не тянут useTranslations. */
export interface StoryCanvasLabels {
  distance: string;
  duration: string;
  avgSpeed: string;
  weather: string;
  speedUnit: string;
  topPrefix: string;
  specs: {
    vehicle: string;
    engine: string;
    power: string;
    zeroToHundred: string;
  };
}

function renderWidget(
  w: WidgetPlacement,
  data: StoryCanvasWidgetData,
  labels: StoryCanvasLabels,
): React.ReactNode {
  // Общий bg для тех виджетов, которые поддерживают цикл фона по тапу.
  // Для остальных w.variant игнорируется (compass использует под стиль
  // карты, route — не циклится).
  const bg = (w.variant as "none" | "solid" | "translucent" | undefined) ?? "none";

  switch (w.kind) {
    case "logo":
      return <LogoWidget bg={bg} />;
    case "compass":
      // Компас показываем всегда: без гео/mapbox рендерится без карты
      // (тёмный диск + буквы + стрелка). Это даёт ответ "где компас?" —
      // виджет виден на карточке независимо от разрешений.
      return (
        <CompassWidget
          dataUrl={data.compass?.dataUrl ?? ""}
          heading={data.compass?.heading ?? 0}
          settings={data.compass?.settings}
        />
      );
    case "route":
      if (!data.route) return null;
      return (
        <RouteWidget
          polyline={data.route.polyline}
          bbox={data.route.bbox}
          startName={data.route.startName}
          endName={data.route.endName}
          settings={w.routeSettings}
        />
      );
    case "distance":
      if (!data.distance) return null;
      return (
        <DistancePill
          valueKm={data.distance.valueKm}
          label={labels.distance}
          bg={bg}
        />
      );
    case "duration":
      if (!data.duration) return null;
      return (
        <DurationPill
          valueMin={data.duration.valueMin}
          label={labels.duration}
          bg={bg}
        />
      );
    case "avgSpeed":
      if (!data.avgSpeed) return null;
      return (
        <AvgSpeedPill
          valueKmh={data.avgSpeed.valueKmh}
          label={labels.avgSpeed}
          bg={bg}
        />
      );
    case "weather":
      if (!data.weather) return null;
      return (
        <WeatherPill
          tempC={data.weather.tempC}
          condition={data.weather.condition}
          label={labels.weather}
          bg={bg}
        />
      );
    case "heroSpeed":
      if (!data.heroSpeed) return null;
      return (
        <HeroSpeedWidget
          currentKmh={data.heroSpeed.currentKmh}
          topKmh={data.heroSpeed.topKmh}
          labelUnit={labels.speedUnit}
          labelTopPrefix={labels.topPrefix}
          variant={
            (w.variant as "classic" | "digital" | "radial" | undefined) ??
            "classic"
          }
        />
      );
    case "specsRow":
      if (!data.specsRow) return null;
      return (
        <SpecsRowWidget
          model={data.specsRow.model}
          engine={data.specsRow.engine}
          horsePower={data.specsRow.horsePower}
          zeroToHundredSec={data.specsRow.zeroToHundredSec}
          labels={labels.specs}
        />
      );
    default:
      return null;
  }
}

export function StoryCanvas({
  mode,
  photo,
  widgets,
  data,
  labels,
  previewWidth,
  renderRef,
  onWidgetMove,
  onWidgetScale,
  onWidgetTap,
  photoTransform,
  photoInteractive,
}: StoryCanvasProps) {
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const scale =
    mode === "preview" && previewWidth ? previewWidth / STORY_CANVAS_WIDTH : 1;
  const outerHeight =
    mode === "preview" && previewWidth
      ? previewWidth * (STORY_CANVAS_HEIGHT / STORY_CANVAS_WIDTH)
      : STORY_CANVAS_HEIGHT;
  const outerWidth =
    mode === "preview" && previewWidth ? previewWidth : STORY_CANVAS_WIDTH;

  const outerStyle = useMemo<React.CSSProperties>(() => {
    if (mode === "render") {
      return {
        position: "fixed",
        left: "-99999px",
        top: 0,
        width: `${STORY_CANVAS_WIDTH}px`,
        height: `${STORY_CANVAS_HEIGHT}px`,
        pointerEvents: "none",
      };
    }
    return {
      width: `${outerWidth}px`,
      height: `${outerHeight}px`,
      overflow: "hidden",
      borderRadius: "18px",
      position: "relative",
    };
  }, [mode, outerWidth, outerHeight]);

  const innerStyle = useMemo<React.CSSProperties>(
    () => ({
      width: `${STORY_CANVAS_WIDTH}px`,
      height: `${STORY_CANVAS_HEIGHT}px`,
      transform: scale === 1 ? undefined : `scale(${scale})`,
      transformOrigin: "top left",
      position: "relative",
    }),
    [scale],
  );

  // Трансформация фото: translate в PX от натуральных 1080×1920 +
  // scale. Не используем %-translate — CSS считает его от размера самого
  // элемента, а не канвы, и на разных размерах фото это разъехалось бы.
  const photoImgTransform = useMemo(() => {
    const tx = (photoTransform.xPct / 100) * STORY_CANVAS_WIDTH;
    const ty = (photoTransform.yPct / 100) * STORY_CANVAS_HEIGHT;
    return `translate(${tx}px, ${ty}px) scale(${photoTransform.scale})`;
  }, [photoTransform]);

  const draggable = mode === "preview";
  const photoInteractiveActive = mode === "preview" && !!photoInteractive;

  return (
    <div style={outerStyle} className={styles.outer} ref={renderRef}>
      <div style={innerStyle} className={styles.canvas} ref={canvasRef}>
        {photo && (
          <div
            className={
              photoInteractiveActive
                ? styles.photoLayerInteractive
                : styles.photoLayer
            }
            onPointerDown={photoInteractive?.onPointerDown}
            onPointerMove={photoInteractive?.onPointerMove}
            onPointerUp={photoInteractive?.onPointerUp}
            onPointerCancel={photoInteractive?.onPointerUp}
          >
            {/* next/image не подходит: objectURL от Blob не оптимизируется. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.objectUrl}
              alt=""
              aria-hidden
              draggable={false}
              className={styles.photo}
              style={{
                width: `${STORY_CANVAS_WIDTH}px`,
                height: `${STORY_CANVAS_HEIGHT}px`,
                transform: photoImgTransform,
              }}
            />
          </div>
        )}

        {!photo && <div className={styles.placeholder} />}

        {widgets.map((w) => {
          const node = renderWidget(w, data, labels);
          if (!node) return null;
          return (
            <WidgetSlot
              key={w.id}
              placement={w}
              canvasRef={canvasRef}
              draggable={draggable}
              onMove={onWidgetMove}
              onScale={onWidgetScale}
              onTap={
                onWidgetTap ? (id) => onWidgetTap(id, w.kind) : undefined
              }
            >
              {node}
            </WidgetSlot>
          );
        })}
      </div>
    </div>
  );
}
