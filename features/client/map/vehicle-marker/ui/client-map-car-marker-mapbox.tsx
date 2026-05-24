"use client";

import { Marker, useMap } from "react-map-gl/mapbox";
import { useState, useEffect, useMemo } from "react";
import { Car } from "@/entities/client/vehicle";
import { useTheme } from "@/shared/lib/theme";
import styles from "@/page-layers/client/vehicles/map/ui/client-map-page.module.scss";

export function ClientMapCarMarkerMapbox({
  car,
  isSelected,
  onClick,
}: {
  car: Car;
  isSelected: boolean;
  onClick: (car: Car) => void;
}) {
  const { "client-map": mapRef } = useMap();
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

  const size = useMemo(() => {
    const baseW = zoom < 13 ? 14 : 18;
    const w = Math.max(12, Math.min(28, baseW));
    const h = w * (29 / 12);
    return { w, h };
  }, [zoom]);

  const withChauffeur = Boolean(car.chauffeur?.chauffeur_enabled);

  if (car.latitude == null || car.longitude == null) return null;

  return (
    <Marker
      longitude={car.longitude}
      latitude={car.latitude}
      anchor="center"
      onClick={(e) => {
        e.originalEvent.stopPropagation();
        onClick(car);
      }}
      style={{ cursor: "pointer" }}
    >
      <div className={styles.markerWrap}>
        <div
          className={`${styles.markerLabel} ${isSelected ? styles.markerLabelSelected : ""} ${withChauffeur ? styles.markerLabelChauffeur : ""}`}
        >
          <span className={styles.markerName}>{car.name}</span>
          <span className={styles.markerPlate}>{car.plate_number}</span>
        </div>
        <div
          className={styles.markerIcon}
          style={{ width: size.w, height: size.h }}
        >
          <img
            src={markerImg}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
      </div>
    </Marker>
  );
}
