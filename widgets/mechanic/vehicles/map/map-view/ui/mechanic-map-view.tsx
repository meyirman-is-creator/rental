"use client";

import { useCallback } from "react";
import MapGL, {
  MapProvider,
  type ViewStateChangeEvent,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import type { FleetVehicle } from "@/entities/mechanic/vehicle";
import {
  MechanicMapServiceZonePolygonMapbox,
  MechanicMapUserLocationMarker,
  MechanicVehicleMarker,
} from "@/features/mechanic/vehicles/map";
import { useTheme } from "@/shared/lib/theme";
import {
  MECHANIC_MAP_BOUNDS,
  MECHANIC_MAP_ZOOM,
  type MechanicMapViewState,
} from "../map-view.types";
import styles from "./mechanic-map-view.module.scss";

const MAPBOX_STYLE_LIGHT = "mapbox://styles/mapbox/streets-v12";
const MAPBOX_STYLE_DARK = "mapbox://styles/mapbox/dark-v11";

export interface MechanicMapViewProps {
  viewState: MechanicMapViewState;
  onMove: (evt: ViewStateChangeEvent) => void;
  vehicles: FleetVehicle[];
  selectedId: string | null;
  onVehicleClick: (vehicle: FleetVehicle) => void;
  mapboxAccessToken: string;
  userPosition?: { latitude: number; longitude: number } | null;
  showLabels?: boolean;
  children?: React.ReactNode;
}

export function MechanicMapView({
  viewState,
  onMove,
  vehicles,
  selectedId,
  onVehicleClick,
  mapboxAccessToken,
  userPosition,
  showLabels = true,
  children,
}: MechanicMapViewProps) {
  const { resolved } = useTheme();
  const mapStyle =
    resolved === "dark" ? MAPBOX_STYLE_DARK : MAPBOX_STYLE_LIGHT;

  const handleMove = useCallback(
    (evt: ViewStateChangeEvent) => onMove(evt),
    [onMove],
  );

  return (
    <div className={styles.root}>
      <MapProvider>
        <MapGL
          id="mechanic-vehicles-map"
          mapboxAccessToken={mapboxAccessToken}
          {...viewState}
          onMove={handleMove}
          minZoom={MECHANIC_MAP_ZOOM.MIN}
          maxZoom={MECHANIC_MAP_ZOOM.MAX}
          maxBounds={MECHANIC_MAP_BOUNDS}
          mapStyle={mapStyle}
          attributionControl={false}
          dragRotate={false}
          pitchWithRotate={false}
          touchPitch={false}
          style={{ width: "100%", height: "100%" }}
        >
          <MechanicMapServiceZonePolygonMapbox />
          <MechanicMapUserLocationMarker position={userPosition ?? null} />
          {vehicles.map((v) => (
            <MechanicVehicleMarker
              key={v.id}
              vehicle={v}
              isSelected={selectedId === v.id}
              onClick={onVehicleClick}
              showLabel={showLabels}
            />
          ))}
          {children}
        </MapGL>
      </MapProvider>
    </div>
  );
}
