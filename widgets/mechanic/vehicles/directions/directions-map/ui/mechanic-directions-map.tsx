"use client";

import { useEffect, useMemo, useRef } from "react";
import MapGL, {
  Layer,
  Marker,
  Source,
  type MapRef,
} from "react-map-gl/mapbox";
import type { LineLayer } from "mapbox-gl";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useTheme } from "@/shared/lib/theme";
import styles from "./mechanic-directions-map.module.scss";

const MAPBOX_STYLE_LIGHT = "mapbox://styles/mapbox/streets-v12";
const MAPBOX_STYLE_DARK = "mapbox://styles/mapbox/dark-v11";

const ROUTE_SOURCE_ID = "mechanic-directions-route";
const ROUTE_LAYER: LineLayer = {
  id: "mechanic-directions-route-line",
  type: "line",
  source: ROUTE_SOURCE_ID,
  layout: {
    "line-join": "round",
    "line-cap": "round",
  },
  paint: {
    "line-color": "#16a34a",
    "line-width": 5,
  },
};

export interface MechanicDirectionsMapProps {
  from: [number, number];
  to: [number, number];
  geometry: GeoJSON.LineString | null;
  mapboxAccessToken: string;
}

export function MechanicDirectionsMap({
  from,
  to,
  geometry,
  mapboxAccessToken,
}: MechanicDirectionsMapProps) {
  const { resolved } = useTheme();
  const mapRef = useRef<MapRef | null>(null);

  const mapStyle = resolved === "dark" ? MAPBOX_STYLE_DARK : MAPBOX_STYLE_LIGHT;

  const initialViewState = useMemo(() => {
    const centerLon = (from[0] + to[0]) / 2;
    const centerLat = (from[1] + to[1]) / 2;
    return { longitude: centerLon, latitude: centerLat, zoom: 12 };
  }, [from, to]);

  const routeFeature = useMemo<GeoJSON.Feature<GeoJSON.LineString> | null>(
    () =>
      geometry
        ? { type: "Feature", properties: {}, geometry }
        : null,
    [geometry],
  );

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    const bounds = new mapboxgl.LngLatBounds();
    if (geometry) {
      for (const c of geometry.coordinates) {
        bounds.extend(c as [number, number]);
      }
    } else {
      bounds.extend(from);
      bounds.extend(to);
    }

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, { padding: 80, duration: 600, maxZoom: 16 });
    }
  }, [geometry, from, to]);

  return (
    <div className={styles.root}>
      <MapGL
        ref={mapRef}
        mapboxAccessToken={mapboxAccessToken}
        initialViewState={initialViewState}
        mapStyle={mapStyle}
        attributionControl={false}
        dragRotate={false}
        pitchWithRotate={false}
        touchPitch={false}
        style={{ width: "100%", height: "100%" }}
      >
        {routeFeature ? (
          <Source id={ROUTE_SOURCE_ID} type="geojson" data={routeFeature}>
            <Layer {...ROUTE_LAYER} />
          </Source>
        ) : null}

        <Marker longitude={from[0]} latitude={from[1]} anchor="bottom">
          <div className={`${styles.pin} ${styles.pinClient}`} aria-label="client">
            <span className={styles.pinDot} />
          </div>
        </Marker>

        <Marker longitude={to[0]} latitude={to[1]} anchor="bottom">
          <div className={`${styles.pin} ${styles.pinCar}`} aria-label="car">
            <span className={styles.pinDot} />
          </div>
        </Marker>
      </MapGL>
    </div>
  );
}
