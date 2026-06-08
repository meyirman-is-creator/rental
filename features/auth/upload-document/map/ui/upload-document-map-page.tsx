"use client";

import { useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, MapPin } from "lucide-react";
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
  const t = useTranslations("authUploadDocument");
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

  const COUNT_THRESHOLD = 30;
  const displayCount =
    vehicles.length >= COUNT_THRESHOLD ? `${COUNT_THRESHOLD}+` : `${vehicles.length}`;

  const header = (
    <div className={styles.floatHeader}>
      <span className={styles.floatHeaderIcon} aria-hidden>
        <MapPin size={18} strokeWidth={2.2} />
      </span>
      <div className={styles.floatHeaderText}>
        <span className={styles.floatHeaderTitle}>{t("mapTitle")}</span>
        <span className={styles.floatHeaderSubtitle}>{t("mapSubtitle")}</span>
      </div>
      <span className={styles.floatHeaderCount}>{displayCount}</span>
    </div>
  );

  const backButton = (
    <div className={styles.buttonArea}>
      <button
        type="button"
        className={styles.backButton}
        onClick={() => router.push(backHref)}
        aria-label={tCommon("actions.back")}
      >
        <ArrowLeft size={18} strokeWidth={2.2} aria-hidden />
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
            <p>{t("mapUnavailable")}</p>
          </div>
        </div>
        {backButton}
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.mapWrap}>
        {header}
        <UploadDocumentMapbox
          vehicles={vehicles}
          mapboxAccessToken={accessToken}
        />
      </div>
      {backButton}
    </div>
  );
}
