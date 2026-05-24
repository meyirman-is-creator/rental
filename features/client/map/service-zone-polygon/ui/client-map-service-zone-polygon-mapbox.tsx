"use client";

import {
  POLYGON_COORDS,
  BACKGROUND_POLYGON_COORDS,
} from "@/shared/constants/polygon";
import { POLYGON_ZONE_FOR_RIDING } from "@/shared/constants/polygonZoneForRiding";
import { Source, Layer } from "react-map-gl/mapbox";
import { useMemo } from "react";
import { useTheme } from "@/shared/lib/theme";
import type { FillLayer, LineLayer } from "mapbox-gl";

const RED = "#DC2626";
const ACCENT_ORANGE = "#f17c17";
const BLACK = "#1a1a1a";

const ensureClosed = (coords: number[][]) => {
  if (
    coords.length > 0 &&
    (coords[0][0] !== coords[coords.length - 1][0] ||
      coords[0][1] !== coords[coords.length - 1][1])
  ) {
    coords.push([...coords[0]]);
  }
};

const reverseRing = (coords: number[][]) => [...coords].reverse();

// Зона завершения аренды (внутренняя, polygon.ts) — вне неё ездить можно, но завершить аренду нельзя
const completionZoneCoords = POLYGON_COORDS.map((p) => [p.lng, p.lat]);
ensureClosed(completionZoneCoords);

// Зона езды (внешняя, map.json) — вне неё ездить вообще нельзя
const ridingZoneCoords = POLYGON_ZONE_FOR_RIDING.map((p) => [p.lng, p.lat]);
ensureClosed(ridingZoneCoords);

const bgCoords = BACKGROUND_POLYGON_COORDS.map((p) => [p.lng, p.lat]);
ensureClosed(bgCoords);

// Красный фон: вне зоны езды (дырка = зона езды)
const backgroundWithHoleGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [bgCoords, reverseRing(ridingZoneCoords)],
  },
};

// Граница зоны езды (map.json)
const ridingZoneLineGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [ridingZoneCoords],
  },
};

// Зона завершения — только контур
const completionZoneGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [completionZoneCoords],
  },
};

const backgroundFillLayer: FillLayer = {
  id: "client-map-service-zone-background-fill",
  type: "fill",
  source: "client-map-service-zone-background",
  paint: {
    "fill-color": RED,
    "fill-opacity": 0.4,
  },
};

const ridingZoneLineLayer: LineLayer = {
  id: "client-map-riding-zone-border",
  type: "line",
  source: "client-map-riding-zone-border",
  paint: {
    "line-color": RED,
    "line-width": 2,
    "line-opacity": 1,
  },
};

export function ClientMapServiceZonePolygonMapbox() {
  const { resolved } = useTheme();
  const completionLineColor = resolved === "dark" ? ACCENT_ORANGE : BLACK;

  // Граница зоны завершения (polygon.ts): чёрная пунктирная в светлой теме, оранжевая — в тёмной
  const completionZoneLineLayer = useMemo<LineLayer>(
    () => ({
      id: "client-map-completion-zone-border",
      type: "line",
      source: "client-map-completion-zone",
      paint: {
        "line-color": completionLineColor,
        "line-width": 2,
        "line-dasharray": [3, 2],
        "line-opacity": 1,
      },
      layout: {
        "line-cap": "butt",
        "line-join": "round",
      },
    }),
    [completionLineColor],
  );

  return (
    <>
      <Source
        id="client-map-service-zone-background"
        type="geojson"
        data={backgroundWithHoleGeoJSON}
      >
        <Layer {...backgroundFillLayer} />
      </Source>
      <Source
        id="client-map-riding-zone-border"
        type="geojson"
        data={ridingZoneLineGeoJSON}
      >
        <Layer {...ridingZoneLineLayer} />
      </Source>
      <Source
        id="client-map-completion-zone"
        type="geojson"
        data={completionZoneGeoJSON}
      >
        <Layer {...completionZoneLineLayer} />
      </Source>
    </>
  );
}
