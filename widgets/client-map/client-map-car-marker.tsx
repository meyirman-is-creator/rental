"use client";

import React, { useState, useEffect } from "react";
import { AdvancedMarker, useMap } from "@vis.gl/react-google-maps";
import { Car } from "@/shared/types/car";
import styles from "@/page-layers/client-map/ui/client-map-page.module.scss";

export function ClientMapCarMarker({
  car,
  isSelected,
  onClick,
}: {
  car: Car;
  isSelected: boolean;
  onClick: (car: Car) => void;
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(13);

  useEffect(() => {
    if (!map) return;
    const update = () => {
      const z = map.getZoom();
      if (z !== undefined) setZoom(Math.round(z));
    };
    update();
    const listener = map.addListener("zoom_changed", update);
    return () => {
      google.maps.event.removeListener(listener);
    };
  }, [map]);

  if (car.latitude == null || car.longitude == null) return null;

  const baseW = zoom < 13 ? 14 : 18;
  const w = Math.max(12, Math.min(28, baseW));
  const h = w * (29 / 12);

  return (
    <AdvancedMarker
      position={{ lat: car.latitude, lng: car.longitude }}
      title={car.name}
      onClick={() => onClick(car)}
    >
      <div className={styles.markerWrap}>
        <div
          className={`${styles.markerLabel} ${isSelected ? styles.markerLabelSelected : ""}`}
        >
          <span className={styles.markerName}>{car.name}</span>
          <span className={styles.markerPlate}>{car.plate_number}</span>
        </div>
        <div
          className={styles.markerIcon}
          style={{ width: w, height: h }}
        >
          <img src="/carmarker.png" alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>
      </div>
    </AdvancedMarker>
  );
}
