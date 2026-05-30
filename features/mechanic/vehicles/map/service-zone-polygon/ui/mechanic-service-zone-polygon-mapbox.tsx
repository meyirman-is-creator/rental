"use client";

import { useMemo } from "react";
import { Layer, Source } from "react-map-gl/mapbox";
import type { FillLayer, LineLayer } from "mapbox-gl";
import {
  POLYGON_COORDS,
  BACKGROUND_POLYGON_COORDS,
} from "@/shared/constants/polygon";
import { POLYGON_ZONE_FOR_RIDING } from "@/shared/constants/polygonZoneForRiding";
import { useTheme } from "@/shared/lib/theme";

const COLOR_RED = "#DC2626";
const COLOR_ACCENT = "#f17c17";
const COLOR_BLACK = "#1a1a1a";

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

const completionZoneCoords = POLYGON_COORDS.map((p) => [p.lng, p.lat]);
ensureClosed(completionZoneCoords);

const ridingZoneCoords = POLYGON_ZONE_FOR_RIDING.map((p) => [p.lng, p.lat]);
ensureClosed(ridingZoneCoords);

const backgroundCoords = BACKGROUND_POLYGON_COORDS.map((p) => [p.lng, p.lat]);
ensureClosed(backgroundCoords);

const backgroundWithHoleGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [backgroundCoords, reverseRing(ridingZoneCoords)],
  },
};

const ridingZoneGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [ridingZoneCoords],
  },
};

const completionZoneGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [completionZoneCoords],
  },
};

const backgroundFillLayer: FillLayer = {
  id: "mechanic-map-service-zone-background-fill",
  type: "fill",
  source: "mechanic-map-service-zone-background",
  paint: {
    "fill-color": COLOR_RED,
    "fill-opacity": 0.4,
  },
};

const ridingZoneLineLayer: LineLayer = {
  id: "mechanic-map-riding-zone-border",
  type: "line",
  source: "mechanic-map-riding-zone-border",
  paint: {
    "line-color": COLOR_RED,
    "line-width": 2,
    "line-opacity": 1,
  },
};

export function MechanicMapServiceZonePolygonMapbox() {
  const { resolved } = useTheme();
  const completionLineColor = resolved === "dark" ? COLOR_ACCENT : COLOR_BLACK;

  const completionZoneLineLayer = useMemo<LineLayer>(
    () => ({
      id: "mechanic-map-completion-zone-border",
      type: "line",
      source: "mechanic-map-completion-zone",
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
        id="mechanic-map-service-zone-background"
        type="geojson"
        data={backgroundWithHoleGeoJSON}
      >
        <Layer {...backgroundFillLayer} />
      </Source>
      <Source
        id="mechanic-map-riding-zone-border"
        type="geojson"
        data={ridingZoneGeoJSON}
      >
        <Layer {...ridingZoneLineLayer} />
      </Source>
      <Source
        id="mechanic-map-completion-zone"
        type="geojson"
        data={completionZoneGeoJSON}
      >
        <Layer {...completionZoneLineLayer} />
      </Source>
    </>
  );
}
