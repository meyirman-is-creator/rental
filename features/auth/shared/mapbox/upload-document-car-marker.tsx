"use client";

import { Marker, useMap } from "react-map-gl/mapbox";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "@/shared/lib/theme";
import styles from "./upload-document-map.module.scss";

interface Vehicle {
  id: string;
  name: string;
  plate_number: string;
  latitude: number;
  longitude: number;
}

export function UploadDocumentCarMarker({ vehicle }: { vehicle: Vehicle }) {
  const { "upload-doc-map": mapRef } = useMap();
  const { resolved } = useTheme();
  const [zoom, setZoom] = useState(13);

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

  const markerImg =
    resolved === "dark" ? "/carmarker_dark.png" : "/carmarker_light.png";

  const size = useMemo(() => {
    const baseW = zoom < 12 ? 14 : zoom < 14 ? 18 : 22;
    const w = Math.max(14, Math.min(26, baseW));
    const h = w * (29 / 12);
    return { w, h };
  }, [zoom]);

  if (vehicle.latitude == null || vehicle.longitude == null) return null;

  return (
    <Marker
      longitude={vehicle.longitude}
      latitude={vehicle.latitude}
      anchor="center"
    >
      <div className={styles.markerWrap}>
        <div className={styles.markerLabel}>
          <span className={styles.markerName}>{vehicle.name}</span>
          <span className={styles.markerPlate}>{vehicle.plate_number}</span>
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
