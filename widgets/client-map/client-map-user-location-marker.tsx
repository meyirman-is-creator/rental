"use client";

import React from "react";
import { AdvancedMarker } from "@vis.gl/react-google-maps";
import styles from "@/page-layers/client-map/ui/client-map-page.module.scss";

type UserPosition = { lat: number; lng: number };

export function ClientMapUserLocationMarker({
  position,
}: {
  position: UserPosition | null;
}) {
  if (!position) return null;

  return (
    <AdvancedMarker
      position={position}
      title="Моё местоположение"
      zIndex={100}
    >
      <div className={styles.userLocationDot} aria-hidden />
    </AdvancedMarker>
  );
}
