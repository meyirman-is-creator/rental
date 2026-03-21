"use client";

import { useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTranslations } from "next-intl";
import carsData from "@/shared/constants/carsForMap.json";
import styles from "./upload-document-map.module.scss";

const UploadDocumentMapbox = dynamic(
  () =>
    import("./upload-document-mapbox").then((mod) => mod.UploadDocumentMapbox),
  {
    ssr: false,
    loading: () => (
      <div className={styles.loading}>
        <div className={styles.spinner} />
      </div>
    ),
  }
);

export function UploadDocumentMap() {
  const t = useTranslations("authUploadDocument");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const vehicles = useMemo(() => {
    const seen = new Set<string>();
    return carsData.vehicles.filter(
      (v): v is typeof v & { latitude: number; longitude: number } => {
        if (
          v.latitude == null ||
          v.longitude == null ||
          v.status !== "FREE" ||
          seen.has(v.id)
        )
          return false;
        seen.add(v.id);
        return true;
      }
    );
  }, []);

  const accessToken = isMounted
    ? process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? ""
    : "";

  if (!isMounted || !accessToken) {
    return (
      <div className={styles.mapContainer}>
        <div className={styles.loading}>
          <div className={styles.spinner} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.mapContainer}>
      <div className={styles.mapWrapper}>
        <UploadDocumentMapbox
          vehicles={vehicles}
          mapboxAccessToken={accessToken}
        />
      </div>
      <div className={styles.mapGradient} />
      <Link
        href="/auth/upload-document/map"
        className={styles.mapBadge}
      >
        <span className={styles.mapBadgeDot} />
        {t("viewAllCars")}
      </Link>
    </div>
  );
}
