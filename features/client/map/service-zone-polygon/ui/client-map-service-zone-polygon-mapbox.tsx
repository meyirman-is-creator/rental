"use client";

import {
  POLYGON_COORDS,
  BACKGROUND_POLYGON_COORDS,
} from "@/shared/constants/polygon";
import { POLYGON_ZONE_FOR_RIDING } from "@/shared/constants/polygonZoneForRiding";
import { Source, Layer } from "react-map-gl/mapbox";
import { useMemo } from "react";
import type { FillLayer, LineLayer } from "mapbox-gl";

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

// Зона завершения аренды (внутренняя, polygon.ts)
const completionZoneCoords = POLYGON_COORDS.map((p) => [p.lng, p.lat]);
ensureClosed(completionZoneCoords);

// Зона езды (внешняя, map.json)
const ridingZoneCoords = POLYGON_ZONE_FOR_RIDING.map((p) => [p.lng, p.lat]);
ensureClosed(ridingZoneCoords);

const bgCoords = BACKGROUND_POLYGON_COORDS.map((p) => [p.lng, p.lat]);
if (
  bgCoords.length > 0 &&
  (bgCoords[0][0] !== bgCoords[bgCoords.length - 1][0] ||
    bgCoords[0][1] !== bgCoords[bgCoords.length - 1][1])
) {
  bgCoords.push(bgCoords[0]);
}

// Красный фон: вне зоны езды (дырка = зона езды)
const backgroundWithHoleGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [bgCoords, reverseRing(ridingZoneCoords)],
  },
};

// Зона езды (прозрачная заливка, с дыркой под зону завершения если различаются)
const ridingZonesEqual =
  ridingZoneCoords.length === completionZoneCoords.length &&
  JSON.stringify(ridingZoneCoords[0]) === JSON.stringify(completionZoneCoords[0]);
const ridingZoneGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: ridingZonesEqual
      ? [ridingZoneCoords]
      : [ridingZoneCoords, reverseRing(completionZoneCoords)],
  },
};

// Зона завершения — только контур (заливка прозрачна)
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
    "fill-color": "#DC2626",
    "fill-opacity": 0.4,
  },
};

const ridingZoneFillLayer: FillLayer = {
  id: "client-map-riding-zone-fill",
  type: "fill",
  source: "client-map-riding-zone",
  paint: {
    "fill-color": "#16A34A",
    "fill-opacity": 0,
  },
};

const completionZoneFillLayer: FillLayer = {
  id: "client-map-completion-zone-fill",
  type: "fill",
  source: "client-map-completion-zone",
  paint: {
    "fill-color": "#86EFAC",
    "fill-opacity": 0,
  },
};

// Граница зоны завершения (polygon.ts) — чёрная, штриховая
const completionZoneLineLayer: LineLayer = {
  id: "client-map-completion-zone-border",
  type: "line",
  source: "client-map-completion-zone",
  paint: {
    "line-color": "#1a1a1a",
    "line-width": 2,
    "line-dasharray": [3, 2],
    "line-opacity": 1,
  },
  layout: {
    "line-cap": "butt",
    "line-join": "round",
  },
};

// Граница зоны езды (map.json) — красная
const ridingZoneLineGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [ridingZoneCoords],
  },
};

const ridingZoneLineLayer: LineLayer = {
  id: "client-map-riding-zone-border",
  type: "line",
  source: "client-map-riding-zone-border",
  paint: {
    "line-color": "#DC2626",
    "line-width": 2,
    "line-opacity": 1,
  },
};

export function ClientMapServiceZonePolygonMapbox() {
  const sources = useMemo(
    () => (
      <>
        <Source
          id="client-map-service-zone-background"
          type="geojson"
          data={backgroundWithHoleGeoJSON}
        >
          <Layer {...backgroundFillLayer} />
        </Source>
        <Source id="client-map-riding-zone" type="geojson" data={ridingZoneGeoJSON}>
          <Layer {...ridingZoneFillLayer} />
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
          <Layer {...completionZoneFillLayer} />
          <Layer {...completionZoneLineLayer} />
        </Source>
      </>
    ),
    [],
  );

  return sources;
}
