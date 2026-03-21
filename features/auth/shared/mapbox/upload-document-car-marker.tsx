"use client";

import { Marker } from "react-map-gl/mapbox";
import styles from "./upload-document-map.module.scss";

interface Vehicle {
  id: string;
  name: string;
  plate_number: string;
  latitude: number;
  longitude: number;
}

export function UploadDocumentCarMarker({ vehicle }: { vehicle: Vehicle }) {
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
        <div className={styles.markerIcon}>
          <img
            src="/carmarker.png"
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
      </div>
    </Marker>
  );
}
