"use client";

import { useEffect, useMemo } from "react";
import { Layer, Marker, Source, useMap } from "react-map-gl/mapbox";
import type { LineLayer } from "mapbox-gl";
import mapboxgl from "mapbox-gl";
import styles from "./nearest-route-layer.module.scss";

const SOURCE_ID = "mechanic-nearest-route";
const LINE_LAYER: LineLayer = {
  id: "mechanic-nearest-route-line",
  type: "line",
  source: SOURCE_ID,
  layout: { "line-join": "round", "line-cap": "round" },
  paint: {
    "line-color": "#2563eb",
    "line-width": 5,
    "line-opacity": 0.92,
  },
};

interface Props {
  geometry: GeoJSON.LineString;
  client: [number, number];
}

export function NearestRouteLayer({ geometry, client }: Props) {
  const { "mechanic-vehicles-map": mapRef } = useMap();

  const feature = useMemo<GeoJSON.Feature<GeoJSON.LineString>>(
    () => ({ type: "Feature", properties: {}, geometry }),
    [geometry],
  );

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;
    const bounds = new mapboxgl.LngLatBounds();
    for (const c of geometry.coordinates) {
      bounds.extend(c as [number, number]);
    }
    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, { padding: 90, duration: 700, maxZoom: 16 });
    }
  }, [mapRef, geometry]);

  return (
    <>
      <Source id={SOURCE_ID} type="geojson" data={feature}>
        <Layer {...LINE_LAYER} />
      </Source>
      <Marker longitude={client[0]} latitude={client[1]} anchor="bottom">
        <div className={styles.clientPin} aria-label="client">
          <span className={styles.clientDot} />
        </div>
      </Marker>
    </>
  );
}
