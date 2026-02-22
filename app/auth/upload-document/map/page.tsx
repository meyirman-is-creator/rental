"use client";

import { useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { MdArrowBack } from "react-icons/md";
import carsData from "@/shared/constants/carsForMap.json";
import styles from "./page.module.scss";

const UploadDocumentMapbox = dynamic(
  () =>
    import("@/features/auth/auth-upload-document/map").then(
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

export default function UploadDocumentMapPage() {
  const tCommon = useTranslations("common");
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

  if (!isMounted) {
    return (
      <div className={styles.container}>
        <header className={styles.header}>
          <Link
            href="/auth/upload-document"
            className={styles.backLink}
            aria-label={tCommon("actions.back")}
          >
            <MdArrowBack size={26} />
          </Link>
        </header>
        <div className={styles.mapWrap}>
          <div className={styles.loading}>
            <div className={styles.spinner} />
          </div>
        </div>
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className={styles.container}>
        <header className={styles.header}>
          <Link
            href="/auth/upload-document"
            className={styles.backLink}
            aria-label={tCommon("actions.back")}
          >
            <MdArrowBack size={26} />
          </Link>
        </header>
        <div className={styles.mapWrap}>
          <div className={styles.loading}>
            <p>Map unavailable</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link
          href="/auth/upload-document"
          className={styles.backLink}
          aria-label={tCommon("actions.back")}
        >
          <MdArrowBack size={26} />
        </Link>
      </header>
      <div className={styles.mapWrap}>
        <UploadDocumentMapbox
          vehicles={vehicles}
          mapboxAccessToken={accessToken}
        />
      </div>
    </div>
  );
}
