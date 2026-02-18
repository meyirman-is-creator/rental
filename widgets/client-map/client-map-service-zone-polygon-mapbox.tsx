"use client";

import {
  POLYGON_COORDS,
  BACKGROUND_POLYGON_COORDS,
} from "@/shared/constants/polygon";
import { Source, Layer } from "react-map-gl/mapbox";
import { useMemo } from "react";
import type { FillLayer, LineLayer } from "mapbox-gl";

const serviceZoneCoords = POLYGON_COORDS.map((p) => [p.lng, p.lat] as [number, number]);
if (
  serviceZoneCoords.length > 0 &&
  (serviceZoneCoords[0][0] !== serviceZoneCoords[serviceZoneCoords.length - 1][0] ||
    serviceZoneCoords[0][1] !== serviceZoneCoords[serviceZoneCoords.length - 1][1])
) {
  serviceZoneCoords.push(serviceZoneCoords[0]);
}

const bgCoords = BACKGROUND_POLYGON_COORDS.map((p) => [p.lng, p.lat] as [number, number]);
if (
  bgCoords.length > 0 &&
  (bgCoords[0][0] !== bgCoords[bgCoords.length - 1][0] ||
    bgCoords[0][1] !== bgCoords[bgCoords.length - 1][1])
) {
  bgCoords.push(bgCoords[0]);
}

const backgroundWithHoleGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [bgCoords, serviceZoneCoords],
  },
};

const serviceZoneGeoJSON: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [serviceZoneCoords],
  },
};

const backgroundFillLayer: FillLayer = {
  id: "client-map-service-zone-background-fill",
  type: "fill",
  source: "client-map-service-zone-background",
  paint: {
    "fill-color": "#FF0000",
    "fill-opacity": 0.12,
  },
};

const serviceZoneLineLayer: LineLayer = {
  id: "client-map-service-zone-border",
  type: "line",
  source: "client-map-service-zone",
  paint: {
    "line-color": "#000000",
    "line-width": 2,
    "line-opacity": 0.6,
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
        <Source
          id="client-map-service-zone"
          type="geojson"
          data={serviceZoneGeoJSON}
        >
          <Layer {...serviceZoneLineLayer} />
        </Source>
      </>
    ),
    []
  );

  return sources;
}
