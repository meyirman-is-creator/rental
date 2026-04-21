"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import MapGL, {
  Layer,
  Marker,
  Source,
  type MapRef,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import type {
  ClientTripRouteCoordinate,
  ClientTripDetailRoutePreview,
} from "@/entities/client/trip/detail";
import { filterInvalidClientRouteCoordinates } from "@/features/client/trips/detail/trip-map-viewer";

const MAPBOX_STYLE = "mapbox://styles/mapbox/streets-v12";
const DEFAULT_CENTER = { longitude: 76.8512, latitude: 43.222 };
const DEFAULT_ZOOM = 12;

export interface ClientTripMapCanvasProps {
  preview: ClientTripDetailRoutePreview | null;
  /** Координаты выбранного дня. Если null или [] — polyline не рисуется. */
  dayCoordinates: ClientTripRouteCoordinate[] | null;
  mapboxAccessToken: string;
  interactive?: boolean;
  className?: string;
}

/** Чистая mapbox-подложка с polyline маршрута + маркерами старта/финиша (клиент). */
export function ClientTripMapCanvas({
  preview,
  dayCoordinates,
  mapboxAccessToken,
  interactive = true,
  className,
}: ClientTripMapCanvasProps) {
  const mapRef = useRef<MapRef | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const validDayCoordinates = useMemo(
    () => filterInvalidClientRouteCoordinates(dayCoordinates),
    [dayCoordinates],
  );

  const geojson = useMemo(() => {
    if (!validDayCoordinates.length || validDayCoordinates.length < 2)
      return null;
    return {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: validDayCoordinates.map(
          (c) => [c.lon, c.lat] as [number, number],
        ),
      },
    };
  }, [validDayCoordinates]);

  const startPoint = useMemo(() => {
    if (validDayCoordinates.length > 0) {
      const first = validDayCoordinates[0];
      return { lat: first.lat, lon: first.lon };
    }
    if (preview?.start_latitude != null && preview?.start_longitude != null) {
      return { lat: preview.start_latitude, lon: preview.start_longitude };
    }
    return null;
  }, [validDayCoordinates, preview]);

  const endPoint = useMemo(() => {
    if (validDayCoordinates.length > 0) {
      const last = validDayCoordinates[validDayCoordinates.length - 1];
      return { lat: last.lat, lon: last.lon };
    }
    if (preview?.end_latitude != null && preview?.end_longitude != null) {
      return { lat: preview.end_latitude, lon: preview.end_longitude };
    }
    return null;
  }, [validDayCoordinates, preview]);

  const initialViewState = useMemo(() => {
    if (startPoint) {
      return {
        longitude: startPoint.lon,
        latitude: startPoint.lat,
        zoom: 13,
      };
    }
    return { ...DEFAULT_CENTER, zoom: DEFAULT_ZOOM };
  }, [startPoint]);

  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const map = mapRef.current;

    if (geojson && validDayCoordinates.length >= 2) {
      let minLat = Infinity;
      let maxLat = -Infinity;
      let minLon = Infinity;
      let maxLon = -Infinity;
      for (const c of validDayCoordinates) {
        if (c.lat < minLat) minLat = c.lat;
        if (c.lat > maxLat) maxLat = c.lat;
        if (c.lon < minLon) minLon = c.lon;
        if (c.lon > maxLon) maxLon = c.lon;
      }
      map.fitBounds(
        [
          [minLon, minLat],
          [maxLon, maxLat],
        ],
        { padding: 40, duration: 500, maxZoom: 15 },
      );
      return;
    }

    if (startPoint && endPoint) {
      map.fitBounds(
        [
          [
            Math.min(startPoint.lon, endPoint.lon),
            Math.min(startPoint.lat, endPoint.lat),
          ],
          [
            Math.max(startPoint.lon, endPoint.lon),
            Math.max(startPoint.lat, endPoint.lat),
          ],
        ],
        { padding: 60, duration: 500, maxZoom: 14 },
      );
      return;
    }

    if (startPoint) {
      map.flyTo({
        center: [startPoint.lon, startPoint.lat],
        zoom: 14,
        duration: 400,
      });
    }
  }, [mapReady, geojson, validDayCoordinates, startPoint, endPoint]);

  return (
    <div
      className={className}
      style={{ position: "relative", width: "100%", height: "100%" }}
    >
      <MapGL
        ref={mapRef}
        mapboxAccessToken={mapboxAccessToken}
        initialViewState={initialViewState}
        mapStyle={MAPBOX_STYLE}
        attributionControl={false}
        dragRotate={false}
        scrollZoom={interactive}
        dragPan={interactive}
        doubleClickZoom={interactive}
        touchZoomRotate={interactive}
        style={{ width: "100%", height: "100%" }}
        onLoad={() => setMapReady(true)}
      >
        {geojson && (
          <Source id="client-trip-route" type="geojson" data={geojson}>
            <Layer
              id="client-trip-route-line"
              type="line"
              paint={{
                "line-color": "#111",
                "line-width": 4,
                "line-opacity": 0.92,
              }}
              layout={{ "line-cap": "round", "line-join": "round" }}
            />
          </Source>
        )}

        {startPoint && (
          <Marker
            longitude={startPoint.lon}
            latitude={startPoint.lat}
            anchor="center"
          >
            <span
              aria-hidden
              style={{
                display: "block",
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "#111",
                border: "3px solid #fff",
                boxShadow: "0 1px 4px rgba(0,0,0,.4)",
              }}
            />
          </Marker>
        )}

        {endPoint && (
          <Marker
            longitude={endPoint.lon}
            latitude={endPoint.lat}
            anchor="center"
          >
            <span
              aria-hidden
              style={{
                display: "block",
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "#fff",
                border: "3px solid #111",
                boxShadow: "0 1px 4px rgba(0,0,0,.4)",
              }}
            />
          </Marker>
        )}
      </MapGL>
    </div>
  );
}
