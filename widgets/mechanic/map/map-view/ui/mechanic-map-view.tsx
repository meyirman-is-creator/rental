"use client";

import { useCallback } from "react";
import MapGL, {
  Marker,
  type ViewStateChangeEvent,
  MapProvider,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { PiCarProfileDuotone, PiTruckDuotone } from "react-icons/pi";
import type { MechanicCar } from "@/entities/mechanic/car";
import type { DeliveryItem } from "@/entities/mechanic/delivery";
import styles from "./mechanic-map-view.module.scss";

const MAPBOX_STYLE = "mapbox://styles/mapbox/streets-v12";

const ZOOM = { MIN: 9, MAX: 18, DEFAULT: 12 } as const;
const BOUNDS: [[number, number], [number, number]] = [
  [75, 42],
  [79, 44],
];

export interface MechanicMapViewState {
  longitude: number;
  latitude: number;
  zoom: number;
}

export interface MechanicMapViewProps {
  viewState: MechanicMapViewState;
  onMove: (evt: ViewStateChangeEvent) => void;
  cars: MechanicCar[];
  deliveries: DeliveryItem[];
  onCarClick?: (car: MechanicCar) => void;
  onDeliveryClick?: (item: DeliveryItem) => void;
  mapboxAccessToken: string;
}

export function MechanicMapView({
  viewState,
  onMove,
  cars,
  deliveries,
  onCarClick,
  onDeliveryClick,
  mapboxAccessToken,
}: MechanicMapViewProps) {
  const handleMove = useCallback(
    (evt: ViewStateChangeEvent) => onMove(evt),
    [onMove],
  );

  return (
    <div className={styles.root}>
      <MapProvider>
        <MapGL
          id="mechanic-map"
          mapboxAccessToken={mapboxAccessToken}
          {...viewState}
          onMove={handleMove}
          minZoom={ZOOM.MIN}
          maxZoom={ZOOM.MAX}
          maxBounds={BOUNDS}
          mapStyle={MAPBOX_STYLE}
          attributionControl={false}
          dragRotate={false}
          pitchWithRotate={false}
          touchPitch={false}
          style={{ width: "100%", height: "100%" }}
        >
          {cars
            .filter((c) => c.latitude != null && c.longitude != null)
            .map((c) => (
              <Marker
                key={`car-${c.id}`}
                latitude={c.latitude as number}
                longitude={c.longitude as number}
                anchor="bottom"
              >
                <button
                  type="button"
                  className={`${styles.marker} ${c.needsInspection ? styles.markerInspection : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onCarClick?.(c);
                  }}
                  aria-label={c.plate ?? c.id}
                >
                  <PiCarProfileDuotone size={20} aria-hidden />
                </button>
              </Marker>
            ))}

          {deliveries
            .filter((d) => d.fromLat != null && d.fromLng != null)
            .map((d) => (
              <Marker
                key={`delivery-${d.id}`}
                latitude={d.fromLat as number}
                longitude={d.fromLng as number}
                anchor="bottom"
              >
                <button
                  type="button"
                  className={`${styles.marker} ${styles.markerDelivery}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeliveryClick?.(d);
                  }}
                  aria-label={d.carPlate ?? d.id}
                >
                  <PiTruckDuotone size={20} aria-hidden />
                </button>
              </Marker>
            ))}
        </MapGL>
      </MapProvider>
    </div>
  );
}

export const MECHANIC_MAP_DEFAULT_VIEW_STATE: MechanicMapViewState = {
  longitude: 76.945,
  latitude: 43.238,
  zoom: ZOOM.DEFAULT,
};
