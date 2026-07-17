"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  decodePolyline,
  type CompassStyleId,
  type RouteSettings,
} from "@/entities/client/rent/story-card";
import { useTheme } from "@/shared/lib/theme";
import styles from "./route-widget.module.scss";

// Маршрут — статическая карта Mapbox с наложенной polyline и пинами.
// Цвета полилайна, пинов и стиль карты берутся из RouteSettings (см.
// WidgetPlacement.routeSettings); если settings пусты — падаем на
// дефолты (стиль по теме сайта, оранж + зелёный).

const W = 820;
const H = 440;

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";
const MAPBOX_BASE = "https://api.mapbox.com/styles/v1/mapbox";

const DEFAULT_PATH_COLOR = "#F17C17";
const DEFAULT_START_PIN = "#F17C17";
const DEFAULT_END_PIN = "#3DDC84";

function styleIdFor(id: CompassStyleId | undefined, theme: "dark" | "light"): string {
  const effective = id ?? (theme === "dark" ? "dark" : "light");
  switch (effective) {
    case "dark":
      return "dark-v11";
    case "light":
      return "light-v11";
    case "streets":
      return "streets-v12";
    case "satellite":
      return "satellite-streets-v12";
    default:
      return "streets-v12";
  }
}

// mapbox path-{width}+{hex-without-#}-{opacity}: hex без «#».
function stripHex(color: string): string {
  return color.startsWith("#") ? color.slice(1) : color;
}

export interface RouteWidgetProps {
  polyline: string;
  bbox: [number, number, number, number];
  startName: string;
  endName: string;
  settings?: RouteSettings;
}

export function RouteWidget({
  polyline,
  bbox,
  startName,
  endName,
  settings,
}: RouteWidgetProps) {
  const { resolved: theme } = useTheme();
  const points = useMemo(() => decodePolyline(polyline), [polyline]);

  const pathColor = settings?.pathColor ?? DEFAULT_PATH_COLOR;
  const startPinColor = settings?.startPinColor ?? DEFAULT_START_PIN;
  const endPinColor = settings?.endPinColor ?? DEFAULT_END_PIN;

  const [minLon, minLat, maxLon, maxLat] = bbox;
  const bw = maxLon - minLon || 1;
  const bh = maxLat - minLat || 1;
  const PAD_PCT = 0.08;
  const project = (lon: number, lat: number) => ({
    xPct: PAD_PCT + ((lon - minLon) / bw) * (1 - 2 * PAD_PCT),
    yPct: PAD_PCT + (1 - (lat - minLat) / bh) * (1 - 2 * PAD_PCT),
  });

  const first = points[0];
  const last = points[points.length - 1];

  const mapUrl = useMemo(() => {
    if (!MAPBOX_TOKEN || !polyline) return null;
    const styleId = styleIdFor(settings?.mapStyleId, theme);
    const encoded = encodeURIComponent(polyline);
    const path = `path-6+${stripHex(pathColor)}-1.0(${encoded})`;
    let pins = "";
    if (first && last) {
      pins =
        `,pin-s+${stripHex(startPinColor)}(${first[0]},${first[1]})` +
        `,pin-s+${stripHex(endPinColor)}(${last[0]},${last[1]})`;
    }
    return (
      `${MAPBOX_BASE}/${styleId}/static/${path}${pins}` +
      `/auto/${W}x${H}@2x?access_token=${MAPBOX_TOKEN}`
    );
  }, [polyline, theme, first, last, settings?.mapStyleId, pathColor, startPinColor, endPinColor]);

  const [imgReady, setImgReady] = useState(false);
  useEffect(() => {
    setImgReady(false);
  }, [mapUrl]);

  if (points.length < 2 || !mapUrl) return null;

  const startProj = project(first[0], first[1]);
  const endProj = project(last[0], last[1]);

  return (
    <div className={styles.wrap} style={{ width: W, height: H }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={mapUrl}
        alt=""
        aria-hidden
        draggable={false}
        crossOrigin="anonymous"
        onLoad={() => setImgReady(true)}
        className={styles.map}
        data-ready={imgReady ? "true" : "false"}
      />
      {!imgReady && <div className={styles.mapPlaceholder} aria-hidden />}

      {startName && (
        <div
          className={styles.pill}
          style={{
            left: `${startProj.xPct * 100}%`,
            top: `${startProj.yPct * 100}%`,
            transform: "translate(-50%, calc(-100% - 18px))",
          }}
        >
          <span
            className={styles.pillDot}
            style={{ background: startPinColor }}
            aria-hidden
          />
          {startName}
        </div>
      )}
      {endName && (
        <div
          className={styles.pill}
          style={{
            left: `${endProj.xPct * 100}%`,
            top: `${endProj.yPct * 100}%`,
            transform: "translate(-50%, 18px)",
          }}
        >
          <span
            className={styles.pillDot}
            style={{ background: endPinColor }}
            aria-hidden
          />
          {endName}
        </div>
      )}
    </div>
  );
}
