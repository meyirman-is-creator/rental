"use client";

import { Marker } from "react-map-gl/mapbox";
import styles from "@/page-layers/client/vehicles/map/ui/client-map-page.module.scss";

type UserPosition = { lat: number; lng: number };

export function ClientMapUserLocationMarkerMapbox({
  position,
}: {
  position: UserPosition | null;
}) {
  if (!position) return null;

  return (
    <Marker
      longitude={position.lng}
      latitude={position.lat}
      anchor="center"
      style={{ zIndex: 100 }}
    >
      <div className={styles.userLocationDot} aria-hidden />
    </Marker>
  );
}
