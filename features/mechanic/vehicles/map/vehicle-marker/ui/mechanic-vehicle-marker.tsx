"use client";

import { useEffect, useMemo, useState } from "react";
import { Marker, useMap } from "react-map-gl/mapbox";
import { useTheme } from "@/shared/lib/theme";
import type { FleetVehicle } from "@/entities/mechanic/vehicle";
import {
  getMarkerLabelColors,
  getMechanicStatusColor,
} from "../lib/status-color";
import styles from "./mechanic-vehicle-marker.module.scss";

const ZOOM = {
  MEDIUM_MARKERS: 13,
} as const;

interface Props {
  vehicle: FleetVehicle;
  isSelected: boolean;
  onClick: (vehicle: FleetVehicle) => void;
}

export function MechanicVehicleMarker({ vehicle, isSelected, onClick }: Props) {
  const { "mechanic-vehicles-map": mapRef } = useMap();
  const [zoom, setZoom] = useState(13);
  const { resolved } = useTheme();
  const markerImg =
    resolved === "dark" ? "/carmarker_dark.png" : "/carmarker_light.png";

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;
    const update = () => {
      const z = map.getZoom();
      if (z !== undefined) setZoom(Math.round(z));
    };
    update();
    map.on("zoom", update);
    return () => {
      map.off("zoom", update);
    };
  }, [mapRef]);

  const markerSize = useMemo(() => {
    // Базовая ширина по zoom: маленький при отдалённом виде, больший — при близком.
    const baseWidth = zoom < ZOOM.MEDIUM_MARKERS ? 20 : 26;
    const aspectRatio = 29 / 12;
    const w = Math.max(18, Math.min(34, baseWidth));
    const h = w * aspectRatio;
    return { w, h };
  }, [zoom]);

  // Label видна всегда, на любом зуме.
  const labelFontSize = Math.max(9, Math.min(13, zoom - 2));

  const statusColor = getMechanicStatusColor(vehicle.status);
  const labelColors = getMarkerLabelColors(statusColor);

  if (vehicle.latitude == null || vehicle.longitude == null) return null;

  const borderWidth = isSelected ? 3 : 2;

  return (
    <Marker
      longitude={vehicle.longitude}
      latitude={vehicle.latitude}
      anchor="center"
      onClick={(e) => {
        e.originalEvent.stopPropagation();
        onClick(vehicle);
      }}
      style={{ cursor: "pointer" }}
    >
      <div
        className={styles.container}
        style={{
          minWidth: `${markerSize.w + 16}px`,
          minHeight: `${markerSize.h + 16}px`,
        }}
      >
        <div
          className={styles.label}
          style={{
            top: `${-markerSize.h + 30}px`,
            backgroundColor: labelColors.backgroundColor,
            borderColor: labelColors.borderColor,
            color: labelColors.textColor,
            fontSize: `${labelFontSize}px`,
          }}
        >
          <span className={styles.labelName}>{vehicle.name}</span>
          {vehicle.plateNumber ? (
            <span className={styles.labelPlate}>{vehicle.plateNumber}</span>
          ) : null}
        </div>
        <div
          className={`${styles.imageBox} ${isSelected ? styles.imageBoxSelected : ""}`}
          style={{
            width: `${markerSize.w}px`,
            height: `${markerSize.h}px`,
            border: `${borderWidth}px solid ${statusColor}`,
          }}
        >
          <img
            className={styles.image}
            src={markerImg}
            alt=""
            loading="lazy"
          />
        </div>
      </div>
    </Marker>
  );
}
