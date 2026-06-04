"use client";

import { Marker } from "react-map-gl/mapbox";
import styles from "./mechanic-map-user-location-marker.module.scss";

interface Props {
  position: { latitude: number; longitude: number } | null;
}

export function MechanicMapUserLocationMarker({ position }: Props) {
  if (!position) return null;

  return (
    <Marker
      longitude={position.longitude}
      latitude={position.latitude}
      anchor="center"
      style={{ zIndex: 100 }}
    >
      <div className={styles.dot} aria-hidden>
        <span className={styles.pulse} aria-hidden />
      </div>
    </Marker>
  );
}
