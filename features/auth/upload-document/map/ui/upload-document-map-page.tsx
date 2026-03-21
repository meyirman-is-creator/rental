"use client";

import { useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import carsData from "@/shared/constants/carsForMap.json";
import styles from "./upload-document-map-page.module.scss";

const UploadDocumentMapbox = dynamic(
  () =>
    import("@/features/auth/shared/mapbox").then(
      (mod) => mod.UploadDocumentMapbox
    ),
  {
    ssr: false,
    loading: () => (
      <div className={styles.loading}>
        <div className={styles.spinner} />
      </div>
    ),
  }
);

const backHref = "/auth/upload-document";

export function UploadDocumentMapPage() {
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const vehicles = useMemo(() => {
    const seen = new Set<string>();
    return carsData.vehicles.filter(
      (v): v is typeof v & { latitude: number; longitude: number } => {
        if (v.latitude == null || v.longitude == null || seen.has(v.id))
          return false;
        seen.add(v.id);
        return true;
      }
    );
  }, []);

  const accessToken = isMounted
    ? process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? ""
    : "";

  const backButton = (
    <div className={styles.buttonArea}>
      <button
        type="button"
        className={styles.backButton}
        onClick={() => router.push(backHref)}
        aria-label={tCommon("actions.back")}
      >
        {tCommon("actions.back")}
      </button>
    </div>
  );

  if (!isMounted) {
    return (
      <div className={styles.container}>
        <div className={styles.mapWrap}>
          <div className={styles.loading}>
            <div className={styles.spinner} />
          </div>
        </div>
        {backButton}
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className={styles.container}>
        <div className={styles.mapWrap}>
          <div className={styles.loading}>
            <p>Map unavailable</p>
          </div>
        </div>
        {backButton}
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.mapWrap}>
        <UploadDocumentMapbox
          vehicles={vehicles}
          mapboxAccessToken={accessToken}
        />
      </div>
      {backButton}
    </div>
  );
}
