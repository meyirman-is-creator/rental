"use client";

import { Marker } from "react-map-gl/mapbox";
import { useTheme } from "@/shared/lib/theme";
import type { FleetVehicle } from "@/entities/mechanic/vehicle";
import {
  getMarkerLabelColors,
  getMechanicStatusColor,
} from "../lib/status-color";
import styles from "./mechanic-vehicle-marker.module.scss";

interface Props {
  vehicle: FleetVehicle;
  isSelected: boolean;
  onClick: (vehicle: FleetVehicle) => void;
}

export function MechanicVehicleMarker({ vehicle, isSelected, onClick }: Props) {
  const { resolved } = useTheme();
  const markerImg =
    resolved === "dark" ? "/carmarker_dark.png" : "/carmarker_light.png";

  // Фиксированный размер маркера — не зависит от зума, чтобы машины
  // оставались видимыми при отдалении карты.
  const markerSize = { w: 20, h: 20 * (29 / 12) };

  const labelFontSize = 10;

  const statusColor = getMechanicStatusColor(vehicle.status);
  const labelColors = getMarkerLabelColors(statusColor);

  if (vehicle.latitude == null || vehicle.longitude == null) return null;

  const borderWidth = isSelected ? 3 : 2;

  const speedKmh =
    vehicle.speed != null && Number.isFinite(vehicle.speed)
      ? Math.round(vehicle.speed)
      : null;
  const isMoving = speedKmh != null && speedKmh > 0;
  const hasCourse = vehicle.course != null && Number.isFinite(vehicle.course);
  // При стоянке Course залипает с прошлого пакета, но это последнее валидное
  // направление — оставляем стрелку в этой ориентации, чтобы UI не «сбрасывался».
  const rotation = hasCourse ? (vehicle.course as number) : 0;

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
          {isMoving ? (
            <span className={styles.labelSpeed}>{speedKmh} км/ч</span>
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
          <div
            className={styles.rotator}
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: "transform 300ms linear",
            }}
          >
            {hasCourse ? (
              <svg
                className={styles.directionArrow}
                viewBox="0 0 12 10"
                width="12"
                height="10"
                aria-hidden="true"
              >
                <polygon points="6,0 12,10 0,10" fill={statusColor} />
              </svg>
            ) : null}
            <img
              className={styles.image}
              src={markerImg}
              alt=""
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </Marker>
  );
}
