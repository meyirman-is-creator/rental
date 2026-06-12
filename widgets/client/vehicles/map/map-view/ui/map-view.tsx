"use client";

import { useCallback } from "react";
import MapGL, { ViewStateChangeEvent, MapProvider } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { Car } from "@/entities/client/vehicle";
import { ClientMapServiceZonePolygonMapbox } from "@/features/client/map/service-zone-polygon";
import { ClientMapUserLocationMarkerMapbox } from "@/features/client/map/user-location-marker";
import { ClientMapCarMarkerMapbox } from "@/features/client/map/vehicle-marker";
import { useTheme } from "@/shared/lib/theme";
import type { ClientMapViewState } from "../map-view.types";
import styles from "../map-view.module.scss";

const MAPBOX_STYLE_LIGHT = "mapbox://styles/mapbox/streets-v12";
const MAPBOX_STYLE_DARK = "mapbox://styles/mapbox/dark-v11";

const ZOOM = { MIN: 10, MAX: 18, DEFAULT: 13, CAR_FOCUS: 15 } as const;
const BOUNDS: [[number, number], [number, number]] = [
  [75, 42],
  [79, 44],
];

export type { ClientMapViewState };

export interface MapViewProps {
  viewState: ClientMapViewState;
  onMove: (evt: ViewStateChangeEvent) => void;
  validCars: Car[];
  selectedCar: Car | null;
  userPosition: { lat: number; lng: number } | null;
  onCarClick: (car: Car) => void;
  mapboxAccessToken: string;
}

/** Mapbox canvas + markers + service zone (client map screen). */
export function MapView({
  viewState,
  onMove,
  validCars,
  selectedCar,
  userPosition,
  onCarClick,
  mapboxAccessToken,
}: MapViewProps) {
  const { resolved } = useTheme();
  const mapStyle =
    resolved === "dark" ? MAPBOX_STYLE_DARK : MAPBOX_STYLE_LIGHT;

  const handleMove = useCallback(
    (evt: ViewStateChangeEvent) => {
      onMove(evt);
    },
    [onMove],
  );

  return (
    <div className={styles.root}>
      <MapProvider>
        <MapGL
          id="client-map"
          mapboxAccessToken={mapboxAccessToken}
          {...viewState}
          onMove={handleMove}
          minZoom={ZOOM.MIN}
          maxZoom={ZOOM.MAX}
          maxBounds={BOUNDS}
          mapStyle={mapStyle}
          attributionControl={false}
          style={{ width: "100%", height: "100%" }}
          dragRotate={false}
        >
          <ClientMapServiceZonePolygonMapbox />
          {!selectedCar && (
            <ClientMapUserLocationMarkerMapbox position={userPosition} />
          )}
          {validCars.map((car) => (
            <ClientMapCarMarkerMapbox
              key={car.id}
              car={car}
              isSelected={selectedCar?.id === car.id}
              onClick={onCarClick}
            />
          ))}
        </MapGL>
      </MapProvider>
    </div>
  );
}

/** @deprecated Use MapView — kept for incremental migration */
export const ClientMapMapbox = MapView;
